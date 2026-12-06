#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3fbfd626b0779e107e2c4b00ad17e815ddaee58f7f54e3799aafa3c1ee48050c/contract';
import endContract from '../../snapshots/3fbfd626b0779e107e2c4b00ad17e815ddaee58f7f54e3799aafa3c1ee48050c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b5814dd7bd7085e82fb6613c0dbaa3809db80c31762a7248564975dc19109850/contract';
import startContract from '../../snapshots/b5814dd7bd7085e82fb6613c0dbaa3809db80c31762a7248564975dc19109850/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'tickets', column: 'bounty' }),
      this.dropDefault({ schema: 'public', table: 'tickets', column: 'deadline' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
