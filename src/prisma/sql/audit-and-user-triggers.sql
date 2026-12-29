-- prisma/sql/audit-and-user-triggers.sql
-- Custom PostgreSQL triggers and sentinel user setup for Supabase.
-- Run manually in Supabase SQL Editor after applying Prisma 8 migrations.

-- Clean up legacy trigger/function names from earlier drafts
DROP TRIGGER IF EXISTS trg_archive_deleted_user ON public."user";
DROP FUNCTION IF EXISTS public.archive_and_reassign_deleted_user();

-- 0. Ensure the sentinel 'deleted-user' account exists
INSERT INTO public."user" (
  "id", "name", "firstName", "lastName", "email", "emailVerified", "role", "createdAt", "updatedAt"
)
VALUES (
  'deleted-user', 'Deleted User', 'Deleted', 'User', 'deleted@system.local', false, 'USER', NOW(), NOW()
)
ON CONFLICT ("id") DO NOTHING;

-- 1. Enforce that a nested comment references the same ticketId as its parent
CREATE OR REPLACE FUNCTION public.validate_comment_parent_ticket()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  parent_ticket_id INT;
BEGIN
  IF NEW."parentId" IS NOT NULL THEN
    SELECT "ticketId" INTO parent_ticket_id
    FROM public."comments"
    WHERE "id" = NEW."parentId";

    IF parent_ticket_id IS NULL THEN
      RAISE EXCEPTION 'Parent comment % does not exist', NEW."parentId";
    END IF;

    IF parent_ticket_id <> NEW."ticketId" THEN
      RAISE EXCEPTION 'Reply ticketId (%) must match parent comment ticketId (%)', NEW."ticketId", parent_ticket_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_comment_parent ON public."comments";
CREATE TRIGGER trg_validate_comment_parent
  BEFORE INSERT OR UPDATE ON public."comments"
  FOR EACH ROW EXECUTE FUNCTION public.validate_comment_parent_ticket();

-- 2. Log Ticket updates & deletions (and archive child comments on ticket delete)
CREATE OR REPLACE FUNCTION public.log_ticket_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF (OLD."title" IS DISTINCT FROM NEW."title" OR
        OLD."content" IS DISTINCT FROM NEW."content" OR
        OLD."status" IS DISTINCT FROM NEW."status" OR
        OLD."deadline" IS DISTINCT FROM NEW."deadline" OR
        OLD."bounty" IS DISTINCT FROM NEW."bounty" OR
        OLD."userId" IS DISTINCT FROM NEW."userId") THEN
      INSERT INTO public."ticket_history" (
        "ticketId", "userId", "action", "title", "content", "status", "deadline", "bounty", "archivedAt"
      )
      VALUES (
        OLD."id", OLD."userId", 'UPDATED', OLD."title", OLD."content", OLD."status", OLD."deadline", OLD."bounty", NOW()
      );
    END IF;
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public."comment_history" (
      "commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt"
    )
    SELECT "id", "ticketId", "parentId", "userId", 'TICKET_DELETED', "content", NOW()
    FROM public."comments"
    WHERE "ticketId" = OLD."id";

    INSERT INTO public."ticket_history" (
      "ticketId", "userId", "action", "title", "content", "status", "deadline", "bounty", "archivedAt"
    )
    VALUES (
      OLD."id", OLD."userId", 'DELETED', OLD."title", OLD."content", OLD."status", OLD."deadline", OLD."bounty", NOW()
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_ticket_history ON public."tickets";
CREATE TRIGGER trg_ticket_history
  BEFORE UPDATE OR DELETE ON public."tickets"
  FOR EACH ROW EXECUTE FUNCTION public.log_ticket_history();

-- 3. Log Comment updates & direct deletions
CREATE OR REPLACE FUNCTION public.log_comment_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF (OLD."content" IS DISTINCT FROM NEW."content" OR
        OLD."userId" IS DISTINCT FROM NEW."userId") THEN
      INSERT INTO public."comment_history" (
        "commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt"
      )
      VALUES (
        OLD."id", OLD."ticketId", OLD."parentId", OLD."userId", 'UPDATED', OLD."content", NOW()
      );
    END IF;
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    IF EXISTS (SELECT 1 FROM public."tickets" WHERE "id" = OLD."ticketId") THEN
      INSERT INTO public."comment_history" (
        "commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt"
      )
      VALUES (
        OLD."id", OLD."ticketId", OLD."parentId", OLD."userId", 'DELETED', OLD."content", NOW()
      );
    END IF;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_comment_history ON public."comments";
CREATE TRIGGER trg_comment_history
  BEFORE UPDATE OR DELETE ON public."comments"
  FOR EACH ROW EXECUTE FUNCTION public.log_comment_history();

-- 4. Archive deleted user & reassign ownership to 'deleted-user'
CREATE OR REPLACE FUNCTION public.handle_user_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket_ids INT[];
  v_comment_ids INT[];
BEGIN
  IF OLD."id" = 'deleted-user' THEN
    RAISE EXCEPTION 'Cannot delete sentinel deleted-user record';
  END IF;

  SELECT COALESCE(ARRAY_AGG("id"), '{}') INTO v_ticket_ids FROM public."tickets" WHERE "userId" = OLD."id";
  SELECT COALESCE(ARRAY_AGG("id"), '{}') INTO v_comment_ids FROM public."comments" WHERE "userId" = OLD."id";

  INSERT INTO public."deleted_user_archive" (
    "originalUserId", "name", "firstName", "lastName", "username", "email", "role",
    "deletedTicketIds", "deletedCommentIds", "deletedAt"
  )
  VALUES (
    OLD."id", OLD."name", OLD."firstName", OLD."lastName", OLD."username", OLD."email", OLD."role",
    v_ticket_ids, v_comment_ids, NOW()
  )
  ON CONFLICT ("originalUserId") DO UPDATE SET
    "name" = EXCLUDED."name",
    "firstName" = EXCLUDED."firstName",
    "lastName" = EXCLUDED."lastName",
    "username" = EXCLUDED."username",
    "email" = EXCLUDED."email",
    "role" = EXCLUDED."role",
    "deletedTicketIds" = EXCLUDED."deletedTicketIds",
    "deletedCommentIds" = EXCLUDED."deletedCommentIds",
    "deletedAt" = NOW();

  UPDATE public."tickets" SET "userId" = 'deleted-user' WHERE "userId" = OLD."id";
  UPDATE public."comments" SET "userId" = 'deleted-user' WHERE "userId" = OLD."id";

  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_delete_archive ON public."user";
CREATE TRIGGER trg_user_delete_archive
  BEFORE DELETE ON public."user"
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_delete();

-- 5. Reinstate undeleted tickets & comments when a user is readmitted
CREATE OR REPLACE FUNCTION public.handle_user_reinstate()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_archive RECORD;
BEGIN
  SELECT * INTO v_archive
  FROM public."deleted_user_archive"
  WHERE "originalUserId" = NEW."id" OR "email" = NEW."email"
  LIMIT 1;

  IF FOUND THEN
    UPDATE public."tickets"
    SET "userId" = NEW."id"
    WHERE "id" = ANY(v_archive."deletedTicketIds")
      AND "userId" = 'deleted-user';

    UPDATE public."comments"
    SET "userId" = NEW."id"
    WHERE "id" = ANY(v_archive."deletedCommentIds")
      AND "userId" = 'deleted-user';

    DELETE FROM public."deleted_user_archive" WHERE "id" = v_archive."id";
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_reinstate ON public."user";
CREATE TRIGGER trg_user_reinstate
  AFTER INSERT ON public."user"
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_reinstate();
