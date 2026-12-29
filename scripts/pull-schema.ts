/**
 * Introspects the live Supabase `public` schema via PostgreSQL `information_schema`
 * and writes a Mermaid Entity-Relationship Diagram (ERD) to `content/schema-erd.md`.
 *
 * @remarks
 * Connects directly via `pg` using `DATABASE_URL` from `.env` so system views
 * (`information_schema`) can be queried without Prisma 8 contract decoders.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 11:47
 * - **Updated at:** 29/12/2026 11:47
 * - **Version:** 1.1.0
 *
 * @module
 */

import 'dotenv/config';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';

type ColumnRow = {
  table_name: string;
  column_name: string;
  udt_name: string;
  is_nullable: string;
};

type ForeignKeyRow = {
  source_table: string;
  source_column: string;
  target_table: string;
  target_column: string;
};

/**
 * Pulls tables, columns, and foreign keys from the Supabase `public` schema
 * and saves a Mermaid ERD Markdown document into `content/schema-erd.md`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 11:47
 * - **Updated at:** 29/12/2026 11:47
 * - **Version:** 1.1.0
 *
 * @returns A promise that resolves once `content/schema-erd.md` is written.
 */
export async function pullSupabaseSchema() {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set in environment variables.');
  }

  const client = new Client({ connectionString });

  try {
    console.log('Pulling schema from Supabase...');
    await client.connect();

    const { rows: columns } = await client.query<ColumnRow>(`
      SELECT table_name, column_name, udt_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name NOT LIKE '_prisma%'
      ORDER BY table_name, ordinal_position
    `);

    const { rows: foreignKeys } = await client.query<ForeignKeyRow>(`
      SELECT
        kcu.table_name AS source_table,
        kcu.column_name AS source_column,
        ccu.table_name AS target_table,
        ccu.column_name AS target_column
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
      ORDER BY source_table, source_column
    `);

    // Group columns by table
    const tables = new Map<string, ColumnRow[]>();
    for (const col of columns) {
      const list = tables.get(col.table_name) ?? [];
      list.push(col);
      tables.set(col.table_name, list);
    }

    const lines: string[] = [
      '# Supabase Database Schema (ERD)',
      '',
      `> Auto-generated from live Supabase \`public\` schema on ${new Date().toISOString()}.`,
      '',
      '```mermaid',
      'erDiagram',
    ];

    for (const [tableName, cols] of tables.entries()) {
      lines.push(`  ${tableName} {`);
      for (const col of cols) {
        const cleanType = col.udt_name.replace(/^_/, 'arr_');
        const nullableFlag =
          col.is_nullable === 'YES' ? '"nullable"' : '"required"';
        lines.push(`    ${cleanType} ${col.column_name} ${nullableFlag}`);
      }
      lines.push('  }');
    }

    for (const fk of foreignKeys) {
      lines.push(
        `  ${fk.target_table} ||--o{ ${fk.source_table} : "${fk.source_column} -> ${fk.target_column}"`
      );
    }

    lines.push('```', '');

    const outDir = path.join(process.cwd(), 'content');
    const outFile = path.join(outDir, 'schema-erd.md');
    await mkdir(outDir, { recursive: true });
    await writeFile(outFile, lines.join('\n'), 'utf8');

    console.log(`Saved Supabase ERD (${tables.size} tables) to ${outFile}`);
  } catch (error) {
    console.error('Error pulling Supabase schema:', error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

pullSupabaseSchema();
