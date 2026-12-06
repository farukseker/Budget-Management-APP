import { Preferences } from '@capacitor/preferences';
import { initializeDatabase, type AppDatabase } from './database';
import type {
  BudgetDocument,
  CategoryDocument,
  RecurringTransactionDocument,
  SettingsDocument,
  SubscriptionDocument,
  TransactionDocument,
} from './types';

export const BACKUP_FORMAT = 'offline-personal-finance';
export const BACKUP_VERSION = 1;
export const APP_SCHEMA_VERSION = 1;
export const RECOVERY_SNAPSHOT_KEY = 'restore-recovery-snapshot-v1';

export interface AppBackup {
  format: typeof BACKUP_FORMAT;
  backupVersion: typeof BACKUP_VERSION;
  schemaVersion: typeof APP_SCHEMA_VERSION;
  exportedAt: string;
  data: {
    transactions: TransactionDocument[];
    categories: CategoryDocument[];
    recurring_transactions: RecurringTransactionDocument[];
    subscriptions: SubscriptionDocument[];
    budgets: BudgetDocument[];
    settings: SettingsDocument[];
  };
}

export interface SnapshotStore {
  save(snapshot: AppBackup): Promise<void>;
  load(): Promise<AppBackup | null>;
}

const preferencesSnapshotStore: SnapshotStore = {
  async save(snapshot) {
    await Preferences.set({
      key: RECOVERY_SNAPSHOT_KEY,
      value: JSON.stringify(snapshot),
    });
  },
  async load() {
    const result = await Preferences.get({ key: RECOVERY_SNAPSHOT_KEY });
    if (!result.value) return null;
    const parsed = JSON.parse(result.value);
    validateBackup(parsed);
    return parsed as AppBackup;
  },
};

function plainCollection<T>(documents: Array<{ toJSON(): T }>): T[] {
  return documents.map(document => document.toJSON());
}

export async function createBackup(database?: AppDatabase, exportedAt = new Date().toISOString()): Promise<AppBackup> {
  const db = database ?? await initializeDatabase();
  return {
    format: BACKUP_FORMAT,
    backupVersion: BACKUP_VERSION,
    schemaVersion: APP_SCHEMA_VERSION,
    exportedAt,
    data: {
      transactions: plainCollection(await db.transactions.find().exec()),
      categories: plainCollection(await db.categories.find().exec()),
      recurring_transactions: plainCollection(await db.recurring_transactions.find().exec()),
      subscriptions: plainCollection(await db.subscriptions.find().exec()),
      budgets: plainCollection(await db.budgets.find().exec()),
      settings: plainCollection(await db.settings.find().exec()),
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasRequiredString(item: Record<string, unknown>, keys: string[]): boolean {
  return keys.every(key => typeof item[key] === 'string');
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^\d{4}-\d{2}-\d{2}T/.test(value) && !Number.isNaN(Date.parse(value));
}

function validateDocumentArray(
  value: unknown,
  name: string,
  requiredKeys: string[],
): Record<string, unknown>[] {
  if (!Array.isArray(value)) throw new Error(`Backup data.${name} must be an array`);
  const documents = value as unknown[];
  for (const item of documents) {
    if (!isRecord(item) || !hasRequiredString(item, ['id', ...requiredKeys.filter(key => key !== 'id')])) {
      throw new Error(`Backup contains an invalid ${name} document`);
    }
  }
  const ids = documents.map(item => (item as Record<string, unknown>).id);
  if (ids.some(id => typeof id !== 'string' || id.length === 0)) {
    throw new Error(`Backup contains an invalid ${name} id`);
  }
  if (new Set(ids).size !== ids.length) throw new Error(`Backup contains duplicate ${name} ids`);
  return documents as Record<string, unknown>[];
}

export function validateBackup(value: unknown): asserts value is AppBackup {
  if (!isRecord(value)) throw new Error('Backup file must contain a JSON object');
  if (value.format !== BACKUP_FORMAT) throw new Error('This is not a supported finance backup file');
  if (typeof value.backupVersion !== 'number') throw new Error('Backup version is missing');
  if (value.backupVersion !== BACKUP_VERSION) {
    throw new Error(`Unsupported backup version ${value.backupVersion}. This app supports version ${BACKUP_VERSION}.`);
  }
  if (value.schemaVersion !== APP_SCHEMA_VERSION) {
    throw new Error(`Unsupported database schema version ${String(value.schemaVersion)}`);
  }
  if (!isIsoTimestamp(value.exportedAt)) throw new Error('Backup export timestamp is invalid');
  if (!isRecord(value.data)) throw new Error('Backup data is missing');

  const data = value.data;
  validateDocumentArray(data.transactions, 'transactions', ['type', 'currency', 'date', 'categoryId', 'title', 'description', 'source', 'subscriptionId', 'occurrenceKey', 'createdAt', 'updatedAt']);
  validateDocumentArray(data.categories, 'categories', ['name', 'type', 'icon', 'color', 'createdAt', 'updatedAt']);
  validateDocumentArray(data.recurring_transactions, 'recurring_transactions', ['title', 'type', 'currency', 'categoryId', 'frequency', 'startDate', 'nextDueDate', 'handlingMode', 'status', 'createdAt', 'updatedAt']);
  validateDocumentArray(data.subscriptions, 'subscriptions', ['name', 'provider', 'categoryId', 'currency', 'billingInterval', 'startDate', 'nextRenewalDate', 'status', 'createdAt', 'updatedAt']);
  validateDocumentArray(data.budgets, 'budgets', ['categoryId', 'period', 'currency', 'createdAt', 'updatedAt']);
  validateDocumentArray(data.settings, 'settings', ['defaultCurrency', 'locale', 'timeZone', 'theme', 'monthlyReminderTime', 'notificationPermissionState', 'createdAt', 'updatedAt']);

  const settings = data.settings as unknown[];
  if (settings.length > 1) throw new Error('Backup contains more than one settings document');
  if (settings.length === 1 && (settings[0] as Record<string, unknown>).id !== 'app-settings') {
    throw new Error('Backup settings document has an invalid id');
  }

  const forbiddenKeys = ['cardNumber', 'cvv', 'password', 'secret', 'paymentCredentials'];
  const serialized = JSON.stringify(value);
  if (forbiddenKeys.some(key => serialized.includes(`"${key}"`))) {
    throw new Error('Backup contains unsupported sensitive credential fields');
  }
}

async function replaceCollection<T extends { id: string }>(
  collection: { find(): { remove(): Promise<unknown[]> }; insert(document: T): Promise<unknown> },
  documents: T[],
): Promise<void> {
  await collection.find().remove();
  for (const document of documents) {
    await collection.insert(document);
  }
}

export async function restoreBackup(
  backup: unknown,
  database?: AppDatabase,
  snapshotStore: SnapshotStore = preferencesSnapshotStore,
): Promise<{ restored: true; recoverySnapshotSaved: true }> {
  validateBackup(backup);
  const db = database ?? await initializeDatabase();
  const snapshot = await createBackup(db);

  await snapshotStore.save(snapshot);

  try {
    await replaceCollection(db.transactions, backup.data.transactions);
    await replaceCollection(db.categories, backup.data.categories);
    await replaceCollection(db.recurring_transactions, backup.data.recurring_transactions);
    await replaceCollection(db.subscriptions, backup.data.subscriptions);
    await replaceCollection(db.budgets, backup.data.budgets);
    await replaceCollection(db.settings, backup.data.settings);
  } catch (error) {
    try {
      await replaceCollection(db.transactions, snapshot.data.transactions);
      await replaceCollection(db.categories, snapshot.data.categories);
      await replaceCollection(db.recurring_transactions, snapshot.data.recurring_transactions);
      await replaceCollection(db.subscriptions, snapshot.data.subscriptions);
      await replaceCollection(db.budgets, snapshot.data.budgets);
      await replaceCollection(db.settings, snapshot.data.settings);
    } catch {
      throw new Error('Restore failed and automatic data recovery could not complete. Use the saved recovery snapshot.');
    }
    throw new Error(`Restore failed; the previous data was recovered safely. ${error instanceof Error ? error.message : ''}`);
  }

  return { restored: true, recoverySnapshotSaved: true };
}

export function csvEscape(value: unknown): string {
  const text = String(value ?? '');
  const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export function transactionsToCsv(transactions: TransactionDocument[], locale = 'tr-TR'): string {
  const headers = ['date', 'title', 'description', 'type', 'amountMinor', 'amount', 'currency', 'categoryId', 'source', 'recurringRuleId', 'subscriptionId', 'occurrenceKey'];
  const rows = transactions
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .map(transaction => {
      const amount = (transaction.amountMinor / 100).toLocaleString(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: false,
      });
      return [
        transaction.date,
        transaction.title,
        transaction.description,
        transaction.type,
        transaction.amountMinor,
        amount,
        transaction.currency,
        transaction.categoryId,
        transaction.source,
        transaction.recurringRuleId ?? '',
        transaction.subscriptionId,
        transaction.occurrenceKey,
      ];
    });

  return [
    headers.map(csvEscape).join(','),
    ...rows.map(row => row.map(csvEscape).join(',')),
  ].join('\r\n');
}
