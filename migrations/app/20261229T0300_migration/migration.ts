#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3b8e6ddecebcaea38398fbae5109d53c1ef5d789095ff0354b78a6dae9c0809b/contract';
import startContract from '../../snapshots/3b8e6ddecebcaea38398fbae5109d53c1ef5d789095ff0354b78a6dae9c0809b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f5cb4d1fec9e493753a6f1acf9c06c0e29fbb94319890f8ac338ddcb47e4ae2f/contract';
import endContract from '../../snapshots/f5cb4d1fec9e493753a6f1acf9c06c0e29fbb94319890f8ac338ddcb47e4ae2f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'deleted_user_archive',
        constraint: 'deleted_user_archive_role_check_a8bee70d',
      }),
      this.dropDefault({ schema: 'public', table: 'deleted_user_archive', column: 'role' }),
      this.dropNotNull({ schema: 'public', table: 'deleted_user_archive', column: 'role' }),
      this.dropNotNull({ schema: 'public', table: 'user', column: 'role' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
