#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b5814dd7bd7085e82fb6613c0dbaa3809db80c31762a7248564975dc19109850/contract';
import endContract from '../../snapshots/b5814dd7bd7085e82fb6613c0dbaa3809db80c31762a7248564975dc19109850/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e0f03054bccfac3cc347b74a3f16e60c7c08ab946ab113dd96c3ac8e47d6e17b/contract';
import startContract from '../../snapshots/e0f03054bccfac3cc347b74a3f16e60c7c08ab946ab113dd96c3ac8e47d6e17b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'tickets',
        column: col('bounty', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'tickets',
        column: col('deadline', 'text', {
          notNull: true,
          default: lit('2027-06-20'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
