import { hashPassword } from 'better-auth/crypto';
import { getDb } from './db';

type SupabaseDb = Awaited<ReturnType<typeof getDb>>;

async function main() {
  let db: SupabaseDb | undefined;

  try {
    console.log('Seeding database...');
    db = await getDb();
    const serviceDb = db.asServiceRole();

    // 1. Truncate user (cascades to account, session, tickets) and reset Ticket sequence
    const truncatePlan = serviceDb.raw.sql`
        TRUNCATE TABLE "public"."user", "public"."tickets" CASCADE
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

    // 2. Hash password and prepare IDs/timestamps
    const passwordHash = await hashPassword('adminonce');
    const userId = crypto.randomUUID();
    const now = new Date();

    // 3. Create the admin1 User
    const [adminUser] = await serviceDb.orm.public.User.createAll([
      {
        id: userId,
        name: 'admin1',
        username: 'admin1',
        email: 'admin1@admin.com',
        emailVerified: true,
        passwordHash,
      },
    ]);

    // 4. Create the Better Auth credential Account so admin1 can sign in
    await serviceDb.orm.public.Account.createAll([
      {
        id: crypto.randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId: adminUser.id,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // 5. Create tickets linked to adminUser.id
    const tickets = await serviceDb.orm.public.Ticket.createAll([
      {
        title: 'Update dashboard chart colors',
        content: 'Switch the primary bar color to match the new brand palette.',
        status: 'IN_PROGRESS',
        deadline: new Date().toISOString().split('T')[0],
        bounty: 499,
        userId: adminUser.id,
      },
      {
        title: 'Set up Supabase RLS policies',
        content: 'Configured row-level security for the Ticket table.',
        status: 'DONE',
        deadline: new Date().toISOString().split('T')[0],
        bounty: 399,
        userId: adminUser.id,
      },
      {
        title: 'Optimize mobile navigation menu',
        content: 'Drawer lags slightly on smaller viewports.',
        deadline: new Date().toISOString().split('T')[0],
        bounty: 599,
        userId: adminUser.id,
      },
    ]);

    console.log(
      `Inserted user ${adminUser.username} (with credential account) and ${tickets.length} tickets.`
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
