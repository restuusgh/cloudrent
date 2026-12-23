#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract';
import startContract from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e0d645ccd5f3e688a6537997b4e13bc7c3b7465b05d85152aed77807a5c19122/contract';
import endContract from '../../snapshots/e0d645ccd5f3e688a6537997b4e13bc7c3b7465b05d85152aed77807a5c19122/contract.json' with { type: 'json' };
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
      ...this.renameTable({ schema: 'public', table: 'User', to: 'users' }),
      ...this.renameColumn({
        schema: 'public',
        table: 'users',
        column: 'createdAt',
        to: 'created_at',
      }),
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropColumn({ schema: 'public', table: 'users', column: 'updatedAt' }),
      this.dropColumn({ schema: 'public', table: 'users', column: 'username' }),
      this.createTable({
        schema: 'public',
        table: 'invoices',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('due_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('paid_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('period_end', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('period_start', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('subtotal', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('total', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('voucher_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'invoices_status_check_d0708b5f',
            sql`"status" IN ('draft', 'unpaid', 'paid', 'void')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'payment_webhook_logs',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('event_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('payload', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('processed_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'payment_webhook_logs_provider_check_530571c9',
            sql`"provider" IN ('midtrans', 'xendit', 'manual_transfer')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'payments',
        columns: [
          col('amount', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expires_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('external_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('invoice_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('method', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('paid_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('payload', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('payment_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('purpose', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'payments_provider_check_530571c9',
            sql`"provider" IN ('midtrans', 'xendit', 'manual_transfer')`,
          ),
          checkExpression(
            'payments_purpose_check_e260bda8',
            sql`"purpose" IN ('invoice', 'topup')`,
          ),
          checkExpression(
            'payments_status_check_b6427f5c',
            sql`"status" IN ('pending', 'paid', 'failed', 'expired', 'refunded')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'plans',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('disk_gb', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('price_per_hour', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ram_gb', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('vcpu', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'servers',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('hostname', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('plan_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('started_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('provisioning'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('terminated_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'servers_status_check_459b2d69',
            sql`"status" IN ('provisioning', 'running', 'stopped', 'terminated')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'usage_records',
        columns: [
          col('amount', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('invoice_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('period_end', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('period_start', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('price_per_hour', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('server_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'vouchers',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discount_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('max_uses', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('used_count', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('valid_from', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('valid_until', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('value', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'vouchers_discount_type_check_3aac8e0e',
            sql`"discount_type" IN ('percent', 'fixed')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'wallet_transactions',
        columns: [
          col('amount', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('balance_after', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('invoice_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('note', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('payment_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('wallet_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'wallet_transactions_type_check_38982572',
            sql`"type" IN ('topup', 'charge', 'refund', 'adjustment')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'wallets',
        columns: [
          col('balance', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('is_active', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('role', 'text', {
          notNull: true,
          default: lit('customer'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.setNotNull({ schema: 'public', table: 'users', column: 'name' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'users',
        column: 'password_hash',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'invoices',
        constraint: 'invoices_number_key',
        columns: ['number'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payment_webhook_logs',
        constraint: 'payment_webhook_logs_provider_event_id_key',
        columns: ['provider', 'event_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_external_id_key',
        columns: ['external_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'plans',
        constraint: 'plans_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'servers',
        constraint: 'servers_user_id_hostname_key',
        columns: ['user_id', 'hostname'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usage_records',
        constraint: 'usage_records_server_id_period_start_key',
        columns: ['server_id', 'period_start'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'users',
        constraint: 'users_role_check_b66bc0f0',
        expression: sql`"role" IN ('customer', 'admin')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'vouchers',
        constraint: 'vouchers_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'wallets',
        constraint: 'wallets_user_id_key',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invoices',
        index: 'invoices_status_idx_e98638ab',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invoices',
        index: 'invoices_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invoices',
        index: 'invoices_voucher_id_idx_5fc019fe',
        columns: ['voucher_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_invoice_id_idx_a3b7555d',
        columns: ['invoice_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_status_idx_e98638ab',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'servers',
        index: 'servers_plan_id_idx_f8e0a1e0',
        columns: ['plan_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'servers',
        index: 'servers_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usage_records',
        index: 'usage_records_invoice_id_idx_a3b7555d',
        columns: ['invoice_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usage_records',
        index: 'usage_records_server_id_idx_f26850fd',
        columns: ['server_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'wallet_transactions',
        index: 'wallet_transactions_invoice_id_idx_a3b7555d',
        columns: ['invoice_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'wallet_transactions',
        index: 'wallet_transactions_payment_id_idx_7931cf41',
        columns: ['payment_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'wallet_transactions',
        index: 'wallet_transactions_wallet_id_idx_f6a7fffd',
        columns: ['wallet_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invoices',
        foreignKey: {
          name: 'invoices_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invoices',
        foreignKey: {
          name: 'invoices_voucher_id_fkey',
          columns: ['voucher_id'],
          references: { schema: 'public', table: 'vouchers', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'payments',
        foreignKey: {
          name: 'payments_invoice_id_fkey',
          columns: ['invoice_id'],
          references: { schema: 'public', table: 'invoices', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'payments',
        foreignKey: {
          name: 'payments_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'servers',
        foreignKey: {
          name: 'servers_plan_id_fkey',
          columns: ['plan_id'],
          references: { schema: 'public', table: 'plans', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'servers',
        foreignKey: {
          name: 'servers_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usage_records',
        foreignKey: {
          name: 'usage_records_invoice_id_fkey',
          columns: ['invoice_id'],
          references: { schema: 'public', table: 'invoices', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usage_records',
        foreignKey: {
          name: 'usage_records_server_id_fkey',
          columns: ['server_id'],
          references: { schema: 'public', table: 'servers', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'wallet_transactions',
        foreignKey: {
          name: 'wallet_transactions_invoice_id_fkey',
          columns: ['invoice_id'],
          references: { schema: 'public', table: 'invoices', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'wallet_transactions',
        foreignKey: {
          name: 'wallet_transactions_payment_id_fkey',
          columns: ['payment_id'],
          references: { schema: 'public', table: 'payments', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'wallet_transactions',
        foreignKey: {
          name: 'wallet_transactions_wallet_id_fkey',
          columns: ['wallet_id'],
          references: { schema: 'public', table: 'wallets', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'wallets',
        foreignKey: {
          name: 'wallets_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
