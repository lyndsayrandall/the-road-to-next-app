

import 'dotenv/config';
import { supabase } from '@prisma/orm-extension-supabase/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d';
import contractJson from './contract.json' with { type: 'json' };

type SupabaseDb = Awaited<ReturnType<typeof supabase<Contract>>>;

export const contract = contractFromJson<Contract>(contractJson);

const globalForPrisma = globalThis as unknown as {
  dbPromise: Promise<SupabaseDb> | undefined;
};

export function getDb(): Promise<SupabaseDb> {
  if (!globalForPrisma.dbPromise) {
    globalForPrisma.dbPromise = supabase({
      contract,
      url: process.env['DATABASE_URL']!,
      jwksUrl: process.env['SUPABASE_JWKS_URL']!,
    }).catch((err) => {
      globalForPrisma.dbPromise = undefined;
      throw err;
    });
  }
  return globalForPrisma.dbPromise;
}

export const db = await getDb();