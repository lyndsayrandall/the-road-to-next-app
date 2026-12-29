/**
 * Domain TypeScript types and status constants for tickets, authors, and
 * 3-level nested comments derived from the Prisma 8 schema contract.
 *
 * @remarks
 * Uses explicit non-nullable `user` overrides on {@link TicketWithUser} and
 * {@link CommentLevel1}–{@link CommentLevel3} so queries executed via
 * `db.asServiceRole()` avoid Prisma 8's nullable `@@rls` relation inference.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 08:31
 * - **Updated at:** 29/12/2026 08:33
 * - **Version:** 1.1.0
 *
 * @module
 */

import type { Scalars } from "@prisma/orm-postgres/components/runtime";
import type { Models } from "@/prisma/contract";

/**
 * Scalar database representation of a ticket record from `public.tickets`.
 */
export type Ticket = Scalars<Models.public_Ticket>;

/**
 * Union of valid workflow statuses permitted on a {@link Ticket}.
 */
export type TicketStatus = Ticket["status"];

/**
 * Public author projection reused across tickets and nested comments.
 */
export type TicketAuthor = {
  id: string;
  name: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
};

/**
 * Ticket record joined with a guaranteed non-nullable {@link TicketAuthor}.
 */
export type TicketWithUser = Ticket & {
  user: TicketAuthor;
};

/**
 * Scalar database representation of a comment record from `public.comments`.
 */
export type Comment = Scalars<Models.public_Comment>;

/**
 * Leaf-level (depth 3) nested comment reply with its author.
 */
export type CommentLevel3 = Comment & {
  user: TicketAuthor;
};

/**
 * Mid-level (depth 2) nested comment reply including its {@link CommentLevel3} replies.
 */
export type CommentLevel2 = Comment & {
  user: TicketAuthor;
  replies: CommentLevel3[];
};

/**
 * Top-level (depth 1) ticket comment including its {@link CommentLevel2} reply tree.
 */
export type CommentLevel1 = Comment & {
  user: TicketAuthor;
  replies: CommentLevel2[];
};

/**
 * Full ticket detail aggregate combining {@link TicketWithUser} and its
 * 3-level nested {@link CommentLevel1} thread.
 */
export type TicketDetail = TicketWithUser & {
  comments: CommentLevel1[];
};

/**
 * Exhaustive list of ticket statuses verified against {@link TicketStatus} at compile time.
 */
export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
] as const satisfies readonly TicketStatus[];
