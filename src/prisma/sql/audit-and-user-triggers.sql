-- 0. Ensure the sentinel user exists in your database
INSERT INTO "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
VALUES ('deleted-user', 'Deleted User', 'deleted@system.local', false, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;

-- 1. Enforce that a nested comment references the same ticketId as its parent
CREATE OR REPLACE FUNCTION validate_comment_parent_ticket()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  parent_ticket_id INT;
BEGIN
  IF NEW."parentId" IS NOT NULL THEN
    SELECT "ticketId" INTO parent_ticket_id
    FROM "comments"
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

DROP TRIGGER IF EXISTS trg_validate_comment_parent ON "comments";
CREATE TRIGGER trg_validate_comment_parent
BEFORE INSERT OR UPDATE ON "comments"
FOR EACH ROW EXECUTE FUNCTION validate_comment_parent_ticket();

-- 2. Log Ticket updates & deletions (and archive child comments on ticket delete)
CREATE OR REPLACE FUNCTION log_ticket_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    INSERT INTO "ticket_history" ("ticketId", "userId", "action", "title", "content", "status", "deadline", "bounty", "archivedAt")
    VALUES (OLD."id", OLD."userId", 'UPDATED', OLD."title", OLD."content", OLD."status", OLD."deadline", OLD."bounty", NOW());
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO "comment_history" ("commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt")
    SELECT "id", "ticketId", "parentId", "userId", 'TICKET_DELETED', "content", NOW()
    FROM "comments"
    WHERE "ticketId" = OLD."id";

    INSERT INTO "ticket_history" ("ticketId", "userId", "action", "title", "content", "status", "deadline", "bounty", "archivedAt")
    VALUES (OLD."id", OLD."userId", 'DELETED', OLD."title", OLD."content", OLD."status", OLD."deadline", OLD."bounty", NOW());
    RETURN OLD;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_ticket_history ON "tickets";
CREATE TRIGGER trg_ticket_history
BEFORE UPDATE OR DELETE ON "tickets"
FOR EACH ROW EXECUTE FUNCTION log_ticket_history();

-- 3. Log Comment updates & direct deletions
CREATE OR REPLACE FUNCTION log_comment_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    INSERT INTO "comment_history" ("commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt")
    VALUES (OLD."id", OLD."ticketId", OLD."parentId", OLD."userId", 'UPDATED', OLD."content", NOW());
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    IF EXISTS (SELECT 1 FROM "tickets" WHERE "id" = OLD."ticketId") THEN
      INSERT INTO "comment_history" ("commentId", "ticketId", "parentId", "userId", "action", "content", "archivedAt")
      VALUES (OLD."id", OLD."ticketId", OLD."parentId", OLD."userId", 'DELETED', OLD."content", NOW());
    END IF;
    RETURN OLD;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_comment_history ON "comments";
CREATE TRIGGER trg_comment_history
BEFORE UPDATE OR DELETE ON "comments"
FOR EACH ROW EXECUTE FUNCTION log_comment_history();

-- 4. Archive deleted user & reassign ownership to 'deleted-user'
CREATE OR REPLACE FUNCTION handle_user_delete()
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

  SELECT COALESCE(ARRAY_AGG("id"), '{}') INTO v_ticket_ids FROM "tickets" WHERE "userId" = OLD."id";
  SELECT COALESCE(ARRAY_AGG("id"), '{}') INTO v_comment_ids FROM "comments" WHERE "userId" = OLD."id";

  INSERT INTO "deleted_user_archive" (
    "originalUserId", "name", "username", "email", "deletedTicketIds", "deletedCommentIds", "deletedAt"
  )
  VALUES (
    OLD."id", OLD."name", OLD."username", OLD."email", v_ticket_ids, v_comment_ids, NOW()
  )
  ON CONFLICT ("originalUserId") DO UPDATE SET
    "deletedTicketIds" = EXCLUDED."deletedTicketIds",
    "deletedCommentIds" = EXCLUDED."deletedCommentIds",
    "deletedAt" = NOW();

  UPDATE "tickets" SET "userId" = 'deleted-user' WHERE "userId" = OLD."id";
  UPDATE "comments" SET "userId" = 'deleted-user' WHERE "userId" = OLD."id";

  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_delete_archive ON "user";
CREATE TRIGGER trg_user_delete_archive
BEFORE DELETE ON "user"
FOR EACH ROW EXECUTE FUNCTION handle_user_delete();

-- 5. Reinstate undeleted tickets & comments when a user is readmitted
CREATE OR REPLACE FUNCTION handle_user_reinstate()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_archive RECORD;
BEGIN
  SELECT * INTO v_archive
  FROM "deleted_user_archive"
  WHERE "originalUserId" = NEW."id" OR "email" = NEW."email"
  LIMIT 1;

  IF FOUND THEN
    UPDATE "tickets"
    SET "userId" = NEW."id"
    WHERE "id" = ANY(v_archive."deletedTicketIds")
      AND "userId" = 'deleted-user';

    UPDATE "comments"
    SET "userId" = NEW."id"
    WHERE "id" = ANY(v_archive."deletedCommentIds")
      AND "userId" = 'deleted-user';

    DELETE FROM "deleted_user_archive" WHERE "id" = v_archive."id";
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_reinstate ON "user";
CREATE TRIGGER trg_user_reinstate
AFTER INSERT ON "user"
FOR EACH ROW EXECUTE FUNCTION handle_user_reinstate();
