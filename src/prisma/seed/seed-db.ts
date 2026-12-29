/**
 * Standalone Prisma 8 Supabase database connector for CLI seed scripts.
 *
 * @remarks
 * Avoids top-level `await` so `tsx` can execute `src/prisma/seed.ts` in CJS
 * mode without modifying `src/prisma/db.ts`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:45
 * - **Updated at:** 29/12/2026 09:45
 * - **Version:** 1.0.0
 *
 * @module
 */

import 'dotenv/config';
import { supabase } from '@prisma/orm-extension-supabase/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '../contract.d';
import contractJson from '../contract.json' with { type: 'json' };

export type SupabaseDb = Awaited<ReturnType<typeof supabase<Contract>>>;

const contract = contractFromJson<Contract>(contractJson);

/**
 * Opens a Prisma 8 Supabase connection for CLI seeding without top-level `await`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:45
 * - **Updated at:** 29/12/2026 09:45
 * - **Version:** 1.0.0
 *
 * @returns A connected `SupabaseDb` instance.
 */
export function getSeedDb(): Promise<SupabaseDb> {
  return supabase({
    contract,
    url: process.env['DATABASE_URL']!,
    jwksUrl: process.env['SUPABASE_JWKS_URL']!,
  });
}
