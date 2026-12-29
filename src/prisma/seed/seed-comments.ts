/**
 * Seeds 15 nested comments across the seeded tickets in a 3-level hierarchy
 * (8 primary -> 4 secondary -> 3 tertiary) with random active user authors.
 *
 * @remarks
 * Inserts level by level (`Level 1` -> `Level 2` -> `Level 3`) so each child
 * reply receives a valid persisted `parentId` matching its parent's `ticketId`,
 * satisfying the `trg_validate_comment_parent` database trigger.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:26
 * - **Version:** 1.0.0
 *
 * @module
 */

import type { ServiceRoleDb } from './seed-users';

type AssignableUser = {
  id: string;
};

type SeededTicket = {
  id: number;
};

const PRIMARY_TEXTS = [
  'I can reproduce this issue locally—starting investigation now.',
  'Should we align this with the new design tokens before merging?',
  'Added initial test coverage for the edge cases mentioned above.',
  'Can someone confirm the expected behavior on mobile Safari?',
  'This looks ready for final QA review on staging.',
  'Flagging a potential performance bottleneck when the list exceeds 500 items.',
  'Updated the acceptance criteria based on yesterday’s triage notes.',
  'Verified that existing RLS policies still pass with this change.',
];

const SECONDARY_TEXTS = [
  'Good catch—I pushed a follow-up commit addressing that case.',
  'Confirmed on iOS 18 Safari; layout holds steady at 375px width.',
  'Agreed, let’s keep the query paginated so memory stays flat.',
  'Reviewed the diff and left a minor suggestion on naming.',
];

const TERTIARY_TEXTS = [
  'Thanks for confirming! Merging this into main shortly.',
  'Tested the updated build—looks super smooth now.',
  'Closing the loop here: deployed and verified in staging.',
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Creates 15 comments: 8 primary comments on 8 distinct tickets, 4 secondary
 * replies attached to 4 of those primary comments, and 3 tertiary replies
 * attached to 3 of those secondary comments.
 *
 * @remarks
 * Authors are chosen at random from `activeUsers` (never `'deleted-user'`).
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:26
 * - **Version:** 1.0.0
 *
 * @param serviceDb - Service-role Prisma 8 client that bypasses RLS.
 * @param activeUsers - Active non-sentinel users eligible to author comments.
 * @param tickets - Seeded tickets available to receive top-level comments.
 * @returns Breakdown and total count (15) of created comments.
 */
export async function seedComments(
  serviceDb: ServiceRoleDb,
  activeUsers: AssignableUser[],
  tickets: SeededTicket[]
) {
  // 1. 8 primary comments on 8 distinct randomly selected tickets
  const selectedTickets = shuffle(tickets).slice(0, 8);
  const primaryComments = await serviceDb.orm.public.Comment.createAll(
    selectedTickets.map((ticket, idx) => ({
      content: PRIMARY_TEXTS[idx],
      ticketId: ticket.id,
      parentId: null,
      userId: pickRandom(activeUsers).id,
    }))
  );

  // 2. 4 secondary comments replying to 4 distinct primary comments
  const selectedPrimaries = shuffle(primaryComments).slice(0, 4);
  const secondaryComments = await serviceDb.orm.public.Comment.createAll(
    selectedPrimaries.map((parent, idx) => ({
      content: SECONDARY_TEXTS[idx],
      ticketId: parent.ticketId,
      parentId: parent.id,
      userId: pickRandom(activeUsers).id,
    }))
  );

  // 3. 3 tertiary comments replying to 3 distinct secondary comments
  const selectedSecondaries = shuffle(secondaryComments).slice(0, 3);
  const tertiaryComments = await serviceDb.orm.public.Comment.createAll(
    selectedSecondaries.map((parent, idx) => ({
      content: TERTIARY_TEXTS[idx],
      ticketId: parent.ticketId,
      parentId: parent.id,
      userId: pickRandom(activeUsers).id,
    }))
  );

  return {
    primaryComments,
    secondaryComments,
    tertiaryComments,
    totalCount:
      primaryComments.length +
      secondaryComments.length +
      tertiaryComments.length,
  };
}
