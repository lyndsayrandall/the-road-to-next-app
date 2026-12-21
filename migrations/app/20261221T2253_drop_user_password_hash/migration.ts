#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3fcee0d1c580693d057c3f3744c1a316585a67563975ecfee64404e2bed182b3/contract';
import startContract from '../../snapshots/3fcee0d1c580693d057c3f3744c1a316585a67563975ecfee64404e2bed182b3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7c4c0bd5d0b94dfb16bb4a8d34543ee0f7368cc09edb3bd38e8be31939dc17ba/contract';
import endContract from '../../snapshots/7c4c0bd5d0b94dfb16bb4a8d34543ee0f7368cc09edb3bd38e8be31939dc17ba/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ schema: 'public', table: 'user', column: 'passwordHash' })];
  }
}

MigrationCLI.run(import.meta.url, M);
