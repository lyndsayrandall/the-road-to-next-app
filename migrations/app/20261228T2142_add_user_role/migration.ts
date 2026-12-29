#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3b8e6ddecebcaea38398fbae5109d53c1ef5d789095ff0354b78a6dae9c0809b/contract';
import endContract from '../../snapshots/3b8e6ddecebcaea38398fbae5109d53c1ef5d789095ff0354b78a6dae9c0809b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/59d6e5c8b6b37a292f0851c8544438843e295a2386edf3ca3e4a133c4a683f36/contract';
import startContract from '../../snapshots/59d6e5c8b6b37a292f0851c8544438843e295a2386edf3ca3e4a133c4a683f36/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'deleted_user_archive',
        column: col('role', 'text', {
          notNull: true,
          default: lit('USER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'user',
        column: col('role', 'text', {
          notNull: true,
          default: lit('USER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'deleted_user_archive',
        constraint: 'deleted_user_archive_role_check_a8bee70d',
        expression: sql`"role" IN ('USER', 'ADMIN', 'SUPER_ADMIN')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'user',
        constraint: 'user_role_check_a8bee70d',
        expression: sql`"role" IN ('USER', 'ADMIN', 'SUPER_ADMIN')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
