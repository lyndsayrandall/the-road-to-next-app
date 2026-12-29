/**
 * Main database seed orchestrator.
 *
 * @remarks
 * Truncates all application and audit history tables, resets serial sequences,
 * and sequentially runs `seedUsers`, `seedTickets`, and `seedComments` using
 * a service-role Prisma 8 connection from `getSeedDb`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:49
 * - **Updated at:** 29/12/2026 09:49
 * - **Version:** 1.2.0
 *
 * @module
 */

import { seedComments } from './seed/seed-comments';
import { getSeedDb, type SupabaseDb } from './seed/seed-db';
import { seedTickets } from './seed/seed-tickets';
import { seedUsers } from './seed/seed-users';

/**
 * Resets the database state and executes all seed modules in dependency order.
 *
 * @remarks
 * Sets `process.exitCode = 1` if any step fails and guarantees `db.close()`
 * runs in the `finally` block.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:49
 * - **Updated at:** 29/12/2026 09:49
 * - **Version:** 1.2.0
 *
 * @returns A promise that resolves once all seed modules complete.
 */
export async function main() {
  let db: SupabaseDb | undefined;

  try {
    console.log('Seeding database...');
    db = await getSeedDb();
    const serviceDb = db.asServiceRole();

    // 1. Truncate existing tables (cascades to session, account, comments)
    const truncatePlan = serviceDb.raw.sql`
        TRUNCATE TABLE
          "public"."user",
          "public"."tickets",
          "public"."comments",
          "public"."ticket_history",
          "public"."comment_history",
          "public"."deleted_user_archive"
        CASCADE
      `
      .affectedCount()
      .build();

    // 2. Reset all auto-incrementing serial sequences back to 1
    const resetSeqPlan = serviceDb.raw.sql`
        SELECT
          setval(pg_get_serial_sequence('"public"."tickets"', 'id'), 1, false),
          setval(pg_get_serial_sequence('"public"."comments"', 'id'), 1, false),
          setval(pg_get_serial_sequence('"public"."ticket_history"', 'id'), 1, false),
          setval(pg_get_serial_sequence('"public"."comment_history"', 'id'), 1, false),
          setval(pg_get_serial_sequence('"public"."deleted_user_archive"', 'id'), 1, false)
      `
      .affectedCount()
      .build();

    await serviceDb.execute(truncatePlan);
    await serviceDb.execute(resetSeqPlan);

    // 3. Seed users, tickets, and 3-level nested comments
    const { sentinelUser, createdUsers, activeUsers } =
      await seedUsers(serviceDb);
    const tickets = await seedTickets(serviceDb, activeUsers);
    const commentSummary = await seedComments(serviceDb, activeUsers, tickets);

    console.log(
      `Seeded ${createdUsers.length} users (including ${sentinelUser.id}), ` +
        `${tickets.length} tickets, and ${commentSummary.totalCount} comments ` +
        `(${commentSummary.primaryComments.length} primary, ` +
        `${commentSummary.secondaryComments.length} secondary, ` +
        `${commentSummary.tertiaryComments.length} tertiary).`
    );
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exitCode = 1;
  } finally {
    if (db) {
      await db.close();
    }
  }
}

main();

