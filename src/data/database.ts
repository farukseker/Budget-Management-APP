import {
  addRxPlugin,
  createRxDatabase,
  type RxCollection,
  type RxDatabase,
  type RxStorage,
} from 'rxdb';
import { RxDBMigrationSchemaPlugin } from 'rxdb/plugins/migration-schema';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
import {
  budgetSchema,
  categorySchema,
  recurringTransactionSchema,
  settingsSchema,
  subscriptionSchema,
  transactionSchema,
} from './schemas';
import { transactionMigrationStrategies } from './migrations';
import type {
  BudgetDocument,
  CategoryDocument,
  RecurringTransactionDocument,
  SettingsDocument,
  SubscriptionDocument,
  TransactionDocument,
} from './types';

addRxPlugin(RxDBMigrationSchemaPlugin);

if (import.meta.env.DEV) {
  addRxPlugin(RxDBDevModePlugin);
}

export interface AppCollections {
  transactions: RxCollection<TransactionDocument>;
  categories: RxCollection<CategoryDocument>;
  recurring_transactions: RxCollection<RecurringTransactionDocument>;
  subscriptions: RxCollection<SubscriptionDocument>;
  budgets: RxCollection<BudgetDocument>;
  settings: RxCollection<SettingsDocument>;
}

export type AppDatabase = RxDatabase<AppCollections>;

export interface DatabaseOptions {
  name?: string;
  storage?: RxStorage<any, any>;
}

let databasePromise: Promise<AppDatabase> | null = null;

export async function initializeDatabase(options: DatabaseOptions = {}): Promise<AppDatabase> {
  if (databasePromise) return databasePromise;

  const baseStorage = options.storage ?? getRxStorageDexie();
  databasePromise = createRxDatabase<AppCollections>({
    name: options.name ?? 'offline-personal-finance',
    storage: wrappedValidateAjvStorage({ storage: baseStorage }),
    ignoreDuplicate: import.meta.env.DEV,
  }).then(async (database) => {
    await database.addCollections({
      transactions: {
        schema: transactionSchema,
        migrationStrategies: transactionMigrationStrategies,
      },
      categories: { schema: categorySchema },
      recurring_transactions: { schema: recurringTransactionSchema },
      subscriptions: { schema: subscriptionSchema },
      budgets: { schema: budgetSchema },
      settings: { schema: settingsSchema },
    });
    return database;
  }).catch((error) => {
    databasePromise = null;
    throw new Error(`Could not initialize the local database: ${error instanceof Error ? error.message : 'Unknown storage error'}`);
  });

  return databasePromise;
}

export async function closeDatabase(): Promise<void> {
  if (!databasePromise) return;
  const database = await databasePromise;
  await database.close();
  databasePromise = null;
}

export async function getDatabaseDebugSnapshot(): Promise<Record<string, number>> {
  if (!databasePromise) return {};
  const database = await databasePromise;
  const snapshot: Record<string, number> = {};
  for (const [name, collection] of Object.entries(database.collections)) {
    snapshot[name] = await collection.count().exec();
  }
  return snapshot;
}
