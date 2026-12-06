import { getDb } from './db';

type SupabaseDb = Awaited<ReturnType<typeof getDb>>;

async function main() {
  let db: SupabaseDb | undefined;

  try {
    console.log('Seeding Ticket table...');
    db = await getDb();
    const serviceDb = db.asServiceRole();

    const truncatePlan = serviceDb.raw.sql`
        TRUNCATE TABLE "public"."tickets" CASCADE
      `
        .affectedCount()
        .build();

    const resetSeqPlan = serviceDb.raw.sql`
        SELECT setval(pg_get_serial_sequence('"public"."tickets"', 'id'), 1, false)
      `
        .affectedCount()
        .build();

    await serviceDb.execute(truncatePlan);
    await serviceDb.execute(resetSeqPlan);

    const tickets = await serviceDb.orm.public.Ticket.createAll([
      {
        title: 'Fix login redirect loop',
        content: 'Users get stuck on /callback after signing in with OAuth.',
        status: 'OPEN',

      },
      {
        title: 'Update dashboard chart colors',
        content: 'Switch the primary bar color to match the new brand palette.',
        status: 'IN_PROGRESS',
        deadline: new Date().toISOString().split("T")[0],
        bounty: 499,        
      },
      {
        title: 'Set up Supabase RLS policies',
        content: 'Configured row-level security for the Ticket table.',
        status: 'DONE',
        deadline: new Date().toISOString().split("T")[0],
        bounty: 399,
      },
      {
        title: 'Optimize mobile navigation menu',
        content: 'Drawer lags slightly on smaller viewports.',
        deadline: new Date().toISOString().split("T")[0],
        bounty: 599,
      },
    ]);

    console.log(`Inserted ${tickets.length} tickets.`);
  } catch (error) {
    console.error('Error seeding tickets:', error);
    process.exitCode = 1;
  } finally {
    if (db) {
      await db.close();
    }
  }
}

main();