#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/59d6e5c8b6b37a292f0851c8544438843e295a2386edf3ca3e4a133c4a683f36/contract';
import endContract from '../../snapshots/59d6e5c8b6b37a292f0851c8544438843e295a2386edf3ca3e4a133c4a683f36/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7c4c0bd5d0b94dfb16bb4a8d34543ee0f7368cc09edb3bd38e8be31939dc17ba/contract';
import startContract from '../../snapshots/7c4c0bd5d0b94dfb16bb4a8d34543ee0f7368cc09edb3bd38e8be31939dc17ba/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'tickets',
        constraint: 'tickets_userId_fkey',
        kind: 'foreignKey',
      }),
      this.createTable({
        schema: 'public',
        table: 'comment_history',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('archivedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('commentId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('content', 'character varying(1024)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 1024 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('parentId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('ticketId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'comment_history_action_check_7705be8a',
            sql`"action" IN ('UPDATED', 'DELETED', 'TICKET_DELETED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'comments',
        columns: [
          col('content', 'character varying(1024)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 1024 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('parentId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('ticketId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'deleted_user_archive',
        columns: [
          col('deletedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('deletedCommentIds', 'int4[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/int4@1', many: true },
          }),
          col('deletedTicketIds', 'int4[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/int4@1', many: true },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('originalUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('username', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'deleted_user_archive_deletedCommentIds_elem_not_null_9cb955c7',
            sql`array_position("deletedCommentIds", NULL) IS NULL`,
          ),
          checkExpression(
            'deleted_user_archive_deletedTicketIds_elem_not_null_f7eb8a54',
            sql`array_position("deletedTicketIds", NULL) IS NULL`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ticket_history',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('archivedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('bounty', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('content', 'character varying(1024)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 1024 } },
          }),
          col('deadline', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ticketId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('title', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ticket_history_action_check_7705be8a',
            sql`"action" IN ('UPDATED', 'DELETED', 'TICKET_DELETED')`,
          ),
          checkExpression(
            'ticket_history_status_check_21bcd8dd',
            sql`"status" IN ('OPEN', 'IN_PROGRESS', 'DONE')`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'user',
        column: col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'user',
        column: col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'deleted_user_archive',
        constraint: 'deleted_user_archive_originalUserId_key',
        columns: ['originalUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comment_history',
        index: 'comment_history_commentId_idx_b5a4f615',
        columns: ['commentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comment_history',
        index: 'comment_history_ticketId_idx_2fe526c3',
        columns: ['ticketId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comment_history',
        index: 'comment_history_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comments',
        index: 'comments_parentId_idx_6a68f597',
        columns: ['parentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comments',
        index: 'comments_ticketId_idx_2fe526c3',
        columns: ['ticketId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'comments',
        index: 'comments_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ticket_history',
        index: 'ticket_history_ticketId_idx_2fe526c3',
        columns: ['ticketId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ticket_history',
        index: 'ticket_history_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comments',
        foreignKey: {
          name: 'comments_parentId_fkey',
          columns: ['parentId'],
          references: { schema: 'public', table: 'comments', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comments',
        foreignKey: {
          name: 'comments_ticketId_fkey',
          columns: ['ticketId'],
          references: { schema: 'public', table: 'tickets', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'comments',
        foreignKey: {
          name: 'comments_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tickets',
        foreignKey: {
          name: 'tickets_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'comment_history' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'comments' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'deleted_user_archive' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'ticket_history' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'comments',
        policy: {
          naming: { kind: 'wire', prefix: 'comment_owner_delete', hash: 'c59a3593' },
          tableName: 'comments',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`"userId" = current_setting('request.jwt.claim.sub', true)`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'comments',
        policy: {
          naming: { kind: 'wire', prefix: 'comment_owner_insert', hash: 'f7860694' },
          tableName: 'comments',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`"userId" = current_setting('request.jwt.claim.sub', true)`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'comments',
        policy: {
          naming: { kind: 'wire', prefix: 'comment_owner_update', hash: '1d056eca' },
          tableName: 'comments',
          namespaceId: 'public',
          operation: 'update',
          roles: ['authenticated'],
          using: sql`"userId" = current_setting('request.jwt.claim.sub', true)`,
          withCheck: sql`"userId" = current_setting('request.jwt.claim.sub', true)`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'comments',
        policy: {
          naming: { kind: 'wire', prefix: 'comment_public_select', hash: 'aede9d92' },
          tableName: 'comments',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`true`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'tickets',
        policy: {
          naming: { kind: 'wire', prefix: 'ticket_public_select', hash: 'aede9d92' },
          tableName: 'tickets',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`true`,
          permissive: true,
        },
      }),
      this.dropRlsPolicy({
        schema: 'public',
        table: 'tickets',
        policy: 'ticket_owner_select_883b5900',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
