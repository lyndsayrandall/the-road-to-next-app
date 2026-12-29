/**
 * Seeds the system sentinel `deleted-user` account and role-based application
 * users (`SUPER_ADMIN`, `ADMIN`, `USER`) with Better Auth credential accounts.
 *
 * @remarks
 * Concatenates `firstName` and `lastName` into `name` to match the updated
 * `User` schema contract and hashes passwords with `better-auth/crypto`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:26
 * - **Version:** 1.0.0
 *
 * @module
 */

import { hashPassword } from 'better-auth/crypto';
import type { getDb } from '../db';

export type ServiceRoleDb = ReturnType<
  Awaited<ReturnType<typeof getDb>>['asServiceRole']
>;

type SeedUserConfig = {
  id?: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
  emailVerified: boolean;
};

const SEED_USERS: SeedUserConfig[] = [
  {
    id: 'deleted-user',
    firstName: 'del',
    lastName: 'user',
    username: 'deluser',
    email: 'deluser@project.com',
    password: 'delusers',
    role: 'USER',
    emailVerified: false,
  },
  {
    firstName: 'super',
    lastName: 'admin',
    username: 'supadmin',
    email: 'supadmin@project.com',
    password: 'supadmin',
    role: 'SUPER_ADMIN',
    emailVerified: true,
  },
  {
    firstName: 'normal',
    lastName: 'admin',
    username: 'normadmin',
    email: 'normadmin@project.com',
    password: 'normadmin',
    role: 'ADMIN',
    emailVerified: true,
  },
  {
    firstName: 'general',
    lastName: 'user',
    username: 'genuser',
    email: 'genuser@project.com',
    password: 'genuser',
    role: 'USER',
    emailVerified: true,
  },
];

/**
 * Creates the sentinel user, active role users, and matching Better Auth
 * credential accounts in Supabase.
 *
 * @remarks
 * Returns `activeUsers` excluding `'deleted-user'` so downstream ticket and
 * comment seeders only assign ownership to active accounts.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 09:26
 * - **Updated at:** 29/12/2026 09:26
 * - **Version:** 1.0.0
 *
 * @param serviceDb - Service-role Prisma 8 client that bypasses RLS.
 * @returns The sentinel user, all created users, and active assignable users.
 */
export async function seedUsers(serviceDb: ServiceRoleDb) {
  const now = new Date();
  const usersToCreate = [];
  const accountsToCreate = [];

  for (const cfg of SEED_USERS) {
    const userId = cfg.id ?? crypto.randomUUID();
    const passwordHash = await hashPassword(cfg.password);

    usersToCreate.push({
      id: userId,
      name: `${cfg.firstName} ${cfg.lastName}`.trim(),
      firstName: cfg.firstName,
      lastName: cfg.lastName,
      username: cfg.username,
      email: cfg.email,
      emailVerified: cfg.emailVerified,
      role: cfg.role,
    });

    accountsToCreate.push({
      id: crypto.randomUUID(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    });
  }

  const createdUsers = await serviceDb.orm.public.User.createAll(usersToCreate);
  await serviceDb.orm.public.Account.createAll(accountsToCreate);

  const sentinelUser = createdUsers.find((u) => u.id === 'deleted-user')!;
  const activeUsers = createdUsers.filter((u) => u.id !== 'deleted-user');

  return { sentinelUser, createdUsers, activeUsers };
}
