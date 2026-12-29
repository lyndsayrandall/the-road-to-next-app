/**
 * Seeds 10 sample tickets and assigns each randomly across active users.
 *
 * @remarks
 * Excludes the `'deleted-user'` sentinel account by accepting only the
 * `activeUsers` array returned from `seedUsers`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:51
 * - **Version:** 1.0.0
 *
 * @module
 */

import type { ServiceRoleDb } from './seed-users';

type AssignableUser = {
  id: string;
  username: string | null;
};

type TicketSeedTemplate = {
  title: string;
  content: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  bounty: number;
  daysOffset: number;
};

const TICKET_TEMPLATES: TicketSeedTemplate[] = [
  {
    title: 'Update dashboard chart colors',
    content: 'Switch the primary bar color to match the updated brand palette.',
    status: 'IN_PROGRESS',
    bounty: 499,
    daysOffset: 5,
  },
  {
    title: 'Set up Supabase RLS policies',
    content: 'Configure row-level security for tickets, comments, and history tables.',
    status: 'DONE',
    bounty: 399,
    daysOffset: -2,
  },
  {
    title: 'Optimize mobile navigation menu',
    content: 'Drawer lags slightly on smaller viewports during route transitions.',
    status: 'OPEN',
    bounty: 599,
    daysOffset: 7,
  },
  {
    title: 'Add 3-level nested comment thread UI',
    content: 'Render primary, secondary, and tertiary replies with depth limits.',
    status: 'IN_PROGRESS',
    bounty: 750,
    daysOffset: 4,
  },
  {
    title: 'Implement role-based admin audit viewer',
    content: 'Allow ADMIN and SUPER_ADMIN roles to inspect ticket and comment history.',
    status: 'OPEN',
    bounty: 850,
    daysOffset: 10,
  },
  {
    title: 'Fix pagination sort order on bounty filter',
    content: 'Ensure secondary sort falls back to createdAt descending on tie bounties.',
    status: 'DONE',
    bounty: 299,
    daysOffset: -1,
  },
  {
    title: 'Add firstName and lastName to profile settings',
    content: 'Allow users to edit first and last name while keeping display name synced.',
    status: 'IN_PROGRESS',
    bounty: 350,
    daysOffset: 3,
  },
  {
    title: 'Add keyboard shortcut for quick ticket search',
    content: 'Focus the search bar when pressing Cmd+K or Ctrl+K.',
    status: 'OPEN',
    bounty: 250,
    daysOffset: 12,
  },
  {
    title: 'Validate deadline date picker in UTC',
    content: 'Prevent off-by-one day shifts across client timezones.',
    status: 'DONE',
    bounty: 425,
    daysOffset: -4,
  },
  {
    title: 'Export ticket audit trail to CSV',
    content: 'Provide a downloadable history report for closed tickets.',
    status: 'OPEN',
    bounty: 650,
    daysOffset: 14,
  },
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Inserts 10 sample tickets randomly distributed across active users.
 *
 * @remarks
 * Uses `createAll` in a single batch insert and returns the persisted ticket
 * rows with their database-generated serial `id` values.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:51
 * - **Version:** 1.0.0
 *
 * @param serviceDb - Service-role Prisma 8 client that bypasses RLS.
 * @param activeUsers - Active non-sentinel users eligible to own tickets.
 * @returns The 10 created ticket records.
 */
export async function seedTickets(
  serviceDb: ServiceRoleDb,
  activeUsers: AssignableUser[]
) {
  const now = Date.now();

  const ticketsToCreate = TICKET_TEMPLATES.map((tpl) => {
    const owner = pickRandom(activeUsers);
    const deadlineDate = new Date(now + tpl.daysOffset * 86_400_000)
      .toISOString()
      .split('T')[0];

    return {
      title: tpl.title,
      content: tpl.content,
      status: tpl.status,
      deadline: deadlineDate,
      bounty: tpl.bounty,
      userId: owner.id,
    };
  });

  return serviceDb.orm.public.Ticket.createAll(ticketsToCreate);
}
