
import 'dotenv/config';
import supabasePack from '@prisma/orm-extension-supabase/pack';
import {
  defineConfig as ormConfig,
  // postgres17,
  // postgresDriver,
} from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: './src/prisma/contract.prisma',
      // requiredCapabilities: [...postgres17, ...postgresDriver],
    },
    extensions: [supabasePack],
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});