import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import { addRxPlugin } from 'rxdb';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { closeDatabase, initializeDatabase } from './database';
import { createCategoryRepository, createTransactionRepository, getOrCreateSettings, seedDefaultCategories } from './repositories';
import { transactionMigrationStrategies } from './migrations';
import { filterAndSortTransactions, isValidDateOnly, validateTransactionInput } from './transactions';
import { minorUnitsToDecimal, parseDecimalMinorUnits } from './money';
import type { TransactionDocument } from './types';

addRxPlugin(RxDBDevModePlugin);

const storage = () => getRxStorageDexie({ indexedDB, IDBKeyRange });

function transaction(overrides: Partial<TransactionDocument> = {}): TransactionDocument {
  const now = new Date().toISOString();
  return {
    id: `tx-${Math.random().toString(36).slice(2)}`,
    type: 'expense',
    amountMinor: 1250,
    currency: 'TRY',
    date: '2026-12-06',
    categoryId: 'uncategorized',
    title: 'Groceries',
    description: 'Groceries',
    source: 'manual',
    subscriptionId: '',
    occurrenceKey: '',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('local database', () => {
  beforeEach(async () => {
    await closeDatabase();
  });

  afterEach(async () => {
    await closeDatabase();
  });

  it('initializes collections without a network dependency', async () => {
    const database = await initializeDatabase({ name: `init-${Date.now()}`, storage: storage() });
    expect(database.collections.transactions).toBeDefined();
    expect(database.collections.settings).toBeDefined();
  });

  it('creates, reads, updates, and deletes transactions', async () => {
    const database = await initializeDatabase({ name: `crud-${Date.now()}`, storage: storage() });
    const repository = createTransactionRepository(database);
    const created = await repository.create(transaction());

    expect(await repository.getById(created.id)).toEqual(created);

    const updated = await repository.update(created.id, { description: 'Updated groceries' });
    expect(updated.description).toBe('Updated groceries');
    expect(await repository.delete(created.id)).toBe(true);
    expect(await repository.getById(created.id)).toBeNull();
  });

  it('rejects invalid documents at the schema boundary', async () => {
    const database = await initializeDatabase({ name: `invalid-${Date.now()}`, storage: storage() });
    const repository = createTransactionRepository(database);

    await expect(repository.create(transaction({ amountMinor: 0 }))).rejects.toThrow();
  });

  it('persists documents across database reinitialization', async () => {
    const name = `persistence-${Date.now()}`;
    let database = await initializeDatabase({ name, storage: storage() });
    let repository = createTransactionRepository(database);
    const created = await repository.create(transaction({ id: 'persistent-transaction' }));

    await closeDatabase();
    database = await initializeDatabase({ name, storage: storage() });
    repository = createTransactionRepository(database);

    expect(await repository.getById(created.id)).not.toBeNull();
  });

  it('creates a singleton settings document', async () => {
    const database = await initializeDatabase({ name: `settings-${Date.now()}`, storage: storage() });
    const first = await getOrCreateSettings();
    const second = await getOrCreateSettings();
    expect(first.id).toBe('app-settings');
    expect(second.id).toBe(first.id);
  });

  it('supports transaction migration from schema version zero', () => {
    const migrated = transactionMigrationStrategies[1]({
      id: 'migrated',
      type: 'expense',
      amountMinor: 500,
      currency: 'TRY',
      date: '2026-12-01',
      categoryId: 'uncategorized',
      description: 'Imported description',
      source: 'manual',
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    });

    expect(migrated.title).toBe('Imported description');
  });

  it('validates transaction fields and positive minor-unit amounts', () => {
    expect(parseDecimalMinorUnits('125.50')).toBe(12550);
    expect(parseDecimalMinorUnits('0')).toBeNull();
    expect(parseDecimalMinorUnits('12.345')).toBeNull();
    expect(minorUnitsToDecimal(12550)).toBe('125.50');
    expect(isValidDateOnly('2024-02-29')).toBe(true);
    expect(isValidDateOnly('2023-02-29')).toBe(false);
    expect(validateTransactionInput({
      type: 'expense',
      amountMinor: 12550,
      currency: 'TRY',
      date: '2026-12-06',
      categoryId: 'groceries',
      title: 'Groceries',
      description: '',
    })).toEqual([]);
    expect(validateTransactionInput({
      type: 'expense',
      amountMinor: 0,
      currency: 'TRY',
      date: '2026-02-30',
      categoryId: '',
      title: '',
      description: '',
    }).length).toBeGreaterThan(0);
  });

  it('creates categories and reassigns referenced transactions on safe deletion', async () => {
    const database = await initializeDatabase({ name: `categories-${Date.now()}`, storage: storage() });
    await seedDefaultCategories();
    const categoryRepository = createCategoryRepository(database);
    const transactionRepository = createTransactionRepository(database);
    const now = new Date().toISOString();
    const category = await categoryRepository.create({
      id: 'custom-category',
      name: 'Pets',
      type: 'expense',
      icon: 'paw',
      color: 'neutral',
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    });
    await transactionRepository.create(transaction({ categoryId: category.id }));

    await expect(categoryRepository.delete(category.id)).rejects.toThrow('referenced');
    await expect(categoryRepository.deleteWithReassignment(category.id, 'groceries')).resolves.toEqual({
      deleted: true,
      reassigned: 1,
    });
    const reassigned = await transactionRepository.list();
    expect(reassigned.every(item => item.categoryId === 'groceries')).toBe(true);
  });

  it('filters inclusively and sorts transactions newest first', () => {
    const items = [
      transaction({ id: 'older', date: '2026-12-01', type: 'expense', categoryId: 'groceries', createdAt: '2026-12-01T10:00:00.000Z' }),
      transaction({ id: 'same-date-newer', date: '2026-12-06', type: 'income', categoryId: 'salary', createdAt: '2026-12-06T10:00:00.000Z' }),
      transaction({ id: 'same-date-older', date: '2026-12-06', type: 'expense', categoryId: 'groceries', createdAt: '2026-12-06T09:00:00.000Z' }),
    ];
    const filtered = filterAndSortTransactions(items, {
      startDate: '2026-12-06',
      endDate: '2026-12-06',
      type: 'expense',
      categoryId: 'groceries',
    });

    expect(filtered.map(item => item.id)).toEqual(['same-date-older']);
    expect(filterAndSortTransactions([
      items[0],
      items[1],
      items[2],
    ]).map(item => item.id)).toEqual(['same-date-newer', 'same-date-older', 'older']);
  });
});
