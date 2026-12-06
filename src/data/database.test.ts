import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { indexedDB, IDBKeyRange } from 'fake-indexeddb';
import { addRxPlugin } from 'rxdb';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { closeDatabase, initializeDatabase } from './database';
import { createBudgetRepository, createCategoryRepository, createRecurringTransactionRepository, createSubscriptionRepository, createTransactionRepository, getOrCreateSettings, seedDefaultCategories } from './repositories';
import { transactionMigrationStrategies } from './migrations';
import { filterAndSortTransactions, isValidDateOnly, validateTransactionInput } from './transactions';
import { minorUnitsToDecimal, parseDecimalMinorUnits } from './money';
import { addScheduleInterval, getDueOccurrences, occurrenceKey } from './recurring';
import { addSubscriptionInterval, getAnnualizedCostMinor, getMonthlyEquivalentMinor, getUpcomingRenewals } from './subscriptions';
import { getExpectedNotificationSchedules, getNextMonthlyReviewDate, reconcileNotificationSchedules, subscriptionReminderNotificationId } from './notifications';
import { calculateBudgetUsage, getMonthDateRange, validateBudgetInput } from './budgets';
import { calculateCashFlow, calculateCategorySpending, getYearDateRange } from './reports';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  APP_SCHEMA_VERSION,
  createBackup,
  restoreBackup,
  transactionsToCsv,
  validateBackup,
  type AppBackup,
  type SnapshotStore,
} from './backup';
import type { BudgetDocument, RecurringTransactionDocument, SettingsDocument, SubscriptionDocument, TransactionDocument } from './types';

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

function recurring(overrides: Partial<RecurringTransactionDocument> = {}): RecurringTransactionDocument {
  const now = new Date().toISOString();
  return {
    id: `rule-${Math.random().toString(36).slice(2)}`,
    title: 'Rent',
    type: 'expense',
    amountMinor: 500000,
    currency: 'TRY',
    categoryId: 'bills',
    frequency: 'monthly',
    interval: 1,
    startDate: '2026-01-31',
    nextDueDate: '2026-01-31',
    dayOfMonth: 31,
    monthOfYear: 1,
    handlingMode: 'prompt',
    status: 'active',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function subscription(overrides: Partial<SubscriptionDocument> = {}): SubscriptionDocument {
  const now = new Date().toISOString();
  return {
    id: `subscription-${Math.random().toString(36).slice(2)}`,
    name: 'Streaming',
    provider: 'Example',
    categoryId: 'bills',
    amountMinor: 12000,
    currency: 'TRY',
    billingInterval: 'monthly',
    intervalCount: 1,
    startDate: '2026-01-31',
    nextRenewalDate: '2026-01-31',
    status: 'active',
    reminderDays: [7, 1],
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

  it('clamps monthly dates and preserves the monthly anchor', () => {
    const rule = recurring();
    expect(addScheduleInterval('2026-01-31', rule)).toBe('2026-02-28');
    expect(addScheduleInterval('2026-02-28', rule)).toBe('2026-03-31');
    expect(addScheduleInterval('2026-04-30', { ...rule, dayOfMonth: 30 })).toBe('2026-05-30');
    expect(addScheduleInterval('2026-01-29', { ...rule, dayOfMonth: 29 })).toBe('2026-02-28');
    expect(addScheduleInterval('2026-01-28', { ...rule, dayOfMonth: 28 })).toBe('2026-02-28');
  });

  it('supports weekly and yearly schedules', () => {
    const weekly = recurring({ frequency: 'weekly', interval: 2, startDate: '2026-12-01', nextDueDate: '2026-12-01' });
    expect(addScheduleInterval('2026-12-01', weekly)).toBe('2026-12-15');

    const yearly = recurring({
      frequency: 'yearly',
      interval: 1,
      startDate: '2026-06-15',
      nextDueDate: '2026-06-15',
      dayOfMonth: 15,
      monthOfYear: 6,
    });
    expect(addScheduleInterval('2026-06-15', yearly)).toBe('2027-06-15');
  });

  it('handles leap-day yearly schedules', () => {
    const rule = recurring({
      frequency: 'yearly',
      interval: 1,
      startDate: '2024-02-29',
      nextDueDate: '2024-02-29',
      dayOfMonth: 29,
      monthOfYear: 2,
    });
    expect(addScheduleInterval('2024-02-29', rule)).toBe('2025-02-28');
    expect(addScheduleInterval('2025-02-28', rule)).toBe('2026-02-28');
    expect(addScheduleInterval('2028-02-29', rule)).toBe('2029-02-28');
  });

  it('does not create prompt-mode transactions until confirmed', async () => {
    const database = await initializeDatabase({ name: `prompt-${Date.now()}`, storage: storage() });
    const recurringRepository = createRecurringTransactionRepository(database);
    const transactionRepository = createTransactionRepository(database);
    await recurringRepository.create(recurring({ id: 'prompt-rule', handlingMode: 'prompt' }));

    await recurringRepository.processAutomatic('2026-03-31');
    expect(await transactionRepository.list()).toHaveLength(0);

    const due = await recurringRepository.listDue('2026-03-31');
    expect(due.length).toBeGreaterThan(0);
    await recurringRepository.confirmOccurrence('prompt-rule', due[0].date);
    await recurringRepository.confirmOccurrence('prompt-rule', due[0].date);
    expect(await transactionRepository.list()).toHaveLength(1);
  });

  it('is idempotent across automatic processing and app restarts', async () => {
    const name = `automatic-${Date.now()}`;
    let database = await initializeDatabase({ name, storage: storage() });
    let recurringRepository = createRecurringTransactionRepository(database);
    let transactionRepository = createTransactionRepository(database);
    await recurringRepository.create(recurring({
      id: 'automatic-rule',
      handlingMode: 'automatic',
      startDate: '2026-01-31',
      nextDueDate: '2026-01-31',
    }));

    await recurringRepository.processAutomatic('2026-03-31');
    await recurringRepository.processAutomatic('2026-03-31');
    expect(await transactionRepository.list()).toHaveLength(3);

    await closeDatabase();
    database = await initializeDatabase({ name, storage: storage() });
    recurringRepository = createRecurringTransactionRepository(database);
    transactionRepository = createTransactionRepository(database);
    await recurringRepository.processAutomatic('2026-03-31');
    expect(await transactionRepository.list()).toHaveLength(3);
  });

  it('pause, resume, end, and skip stop or resume future occurrences', async () => {
    const database = await initializeDatabase({ name: `states-${Date.now()}`, storage: storage() });
    const recurringRepository = createRecurringTransactionRepository(database);
    await recurringRepository.create(recurring({ id: 'state-rule', handlingMode: 'prompt' }));

    await recurringRepository.pause('state-rule');
    expect((await recurringRepository.listDue('2026-03-31')).length).toBe(0);
    await recurringRepository.resume('state-rule');
    expect((await recurringRepository.listDue('2026-03-31')).length).toBeGreaterThan(0);
    await recurringRepository.skipOccurrence('state-rule', '2026-01-31');
    expect((await recurringRepository.getById('state-rule'))?.lastProcessedOccurrenceKey).toBe(
      occurrenceKey('state-rule', '2026-01-31'),
    );
    await recurringRepository.end('state-rule', '2026-02-28');
    expect((await recurringRepository.getById('state-rule'))?.status).toBe('ended');
  });

  it('clamps subscription month-end and leap-year renewal dates', () => {
    expect(addSubscriptionInterval('2026-01-31', subscription({ billingInterval: 'monthly' }))).toBe('2026-02-28');
    expect(addSubscriptionInterval('2026-02-28', subscription({ billingInterval: 'monthly', dayOfMonth: 31 }))).toBe('2026-03-31');
    expect(addSubscriptionInterval('2024-02-29', subscription({ billingInterval: 'yearly' }))).toBe('2025-02-28');
  });

  it('calculates normalized monthly and annual subscription costs', () => {
    expect(getMonthlyEquivalentMinor(subscription({ amountMinor: 12000, billingInterval: 'monthly' }))).toBe(12000);
    expect(getMonthlyEquivalentMinor(subscription({ amountMinor: 12000, billingInterval: 'quarterly' }))).toBe(4000);
    expect(getMonthlyEquivalentMinor(subscription({ amountMinor: 12000, billingInterval: 'yearly' }))).toBe(1000);
    expect(getAnnualizedCostMinor(subscription({ amountMinor: 12000, billingInterval: 'yearly' }))).toBe(12000);
  });

  it('separates paused and cancelled subscriptions from forecasts', () => {
    const active = subscription({ id: 'active', nextRenewalDate: '2026-12-10' });
    const paused = subscription({ id: 'paused', status: 'paused', nextRenewalDate: '2026-12-11' });
    const cancelled = subscription({ id: 'cancelled', status: 'cancelled', endDate: '2026-12-05', nextRenewalDate: '2026-12-12' });
    expect(getUpcomingRenewals([paused, cancelled, active], '2026-12-06', 30).map(item => item.id)).toEqual(['active']);
  });

  it('records one subscription expense and prevents repeated duplicate payment actions', async () => {
    const database = await initializeDatabase({ name: `subscription-payment-${Date.now()}`, storage: storage() });
    const subscriptionRepository = createSubscriptionRepository(database);
    const transactionRepository = createTransactionRepository(database);
    await subscriptionRepository.create(subscription({ id: 'payment-subscription', nextRenewalDate: '2026-12-06' }));

    const first = await subscriptionRepository.recordPayment('payment-subscription', '2026-12-06');
    const repeated = await subscriptionRepository.recordPayment('payment-subscription', '2026-12-06');
    expect(first.duplicate).toBe(false);
    expect(repeated.duplicate).toBe(true);
    expect(await transactionRepository.list()).toHaveLength(1);
    expect(await subscriptionRepository.getById('payment-subscription')).toMatchObject({
      lastPaymentDate: '2026-12-06',
      nextRenewalDate: '2027-01-06',
    });
  });

  it('pause, resume, cancel, and archive subscription lifecycle states', async () => {
    const database = await initializeDatabase({ name: `subscription-state-${Date.now()}`, storage: storage() });
    const repository = createSubscriptionRepository(database);
    await repository.create(subscription({ id: 'state-subscription' }));

    await repository.pause('state-subscription');
    expect((await repository.getById('state-subscription'))?.status).toBe('paused');
    await repository.resume('state-subscription');
    expect((await repository.getById('state-subscription'))?.status).toBe('active');
    await repository.cancel('state-subscription', '2026-12-06');
    expect((await repository.getById('state-subscription'))).toMatchObject({
      status: 'cancelled',
      endDate: '2026-12-06',
    });
    await expect(repository.recordPayment('state-subscription', '2026-12-06')).rejects.toThrow('active');
    await repository.archive('state-subscription');
    expect((await repository.getById('state-subscription'))?.status).toBe('archived');
  });

  it('calculates monthly review dates and clamps short months', () => {
    const now = new Date(2026, 0, 31, 10, 0, 0);
    expect(getNextMonthlyReviewDate({ monthlyReminderDay: 31, monthlyReminderTime: '09:00' }, now)?.getMonth()).toBe(1);
    expect(getNextMonthlyReviewDate({ monthlyReminderDay: 31, monthlyReminderTime: '09:00' }, now)?.getDate()).toBe(28);
  });

  it('creates subscription reminders at configured offsets and stable IDs', () => {
    const now = new Date(2026, 11, 1, 10, 0, 0);
    const sub = subscription({
      id: 'notify-sub',
      nextRenewalDate: '2026-12-10',
      reminderDays: [7, 3, 1, 0],
    });
    const settings: SettingsDocument = {
      id: 'app-settings',
      defaultCurrency: 'TRY',
      locale: 'tr-TR',
      timeZone: 'Europe/Istanbul',
      theme: 'system',
      monthlyReminderEnabled: false,
      monthlyReminderDay: 1,
      monthlyReminderTime: '09:00',
      notificationPermissionState: 'granted',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    const schedules = getExpectedNotificationSchedules(settings, [sub], now);
    expect(schedules).toHaveLength(4);
    expect(schedules.map(item => item.id)).toEqual([
      subscriptionReminderNotificationId('notify-sub', '2026-12-10', 7),
      subscriptionReminderNotificationId('notify-sub', '2026-12-10', 3),
      subscriptionReminderNotificationId('notify-sub', '2026-12-10', 1),
      subscriptionReminderNotificationId('notify-sub', '2026-12-10', 0),
    ]);
  });

  it('reconciles stale, missing, and duplicate notification schedules', async () => {
    let scheduledIds: number[] = [];
    let cancelledIds: number[] = [];
    const expected = [
      { id: 101, title: 'One', body: 'One', scheduledAtIso: '2026-12-10T09:00:00.000Z' },
      { id: 102, title: 'Two', body: 'Two', scheduledAtIso: '2026-12-11T09:00:00.000Z' },
    ];
    const result = await reconcileNotificationSchedules({
      getPendingIds: async () => [101, 103, 101],
      schedule: async notifications => {
        scheduledIds = notifications.map(notification => notification.id);
      },
      cancel: async ids => {
        cancelledIds = ids;
      },
    }, expected);
    expect(scheduledIds).toEqual([102]);
    expect(cancelledIds).toEqual([103]);
    expect(result).toEqual({ scheduled: 1, cancelled: 1 });
  });

  it('removes notification schedules for cancelled subscriptions', () => {
    const now = new Date(2026, 11, 1, 10, 0, 0);
    const settings: SettingsDocument = {
      id: 'app-settings',
      defaultCurrency: 'TRY',
      locale: 'tr-TR',
      timeZone: 'Europe/Istanbul',
      theme: 'system',
      monthlyReminderEnabled: false,
      monthlyReminderDay: 1,
      monthlyReminderTime: '09:00',
      notificationPermissionState: 'granted',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    const cancelled = subscription({ id: 'cancelled-notify', status: 'cancelled', nextRenewalDate: '2026-12-10' });
    expect(getExpectedNotificationSchedules(settings, [cancelled], now)).toEqual([]);
  });

  it('creates, updates, lists, and deletes monthly category budgets', async () => {
    const database = await initializeDatabase({ name: `budget-crud-${Date.now()}`, storage: storage() });
    const repository = createBudgetRepository(database);
    const now = new Date().toISOString();
    const budget: BudgetDocument = {
      id: 'budget-groceries-dec',
      categoryId: 'groceries',
      period: 'monthly',
      year: 2026,
      month: 12,
      limitMinor: 500000,
      currency: 'TRY',
      createdAt: now,
      updatedAt: now,
    };
    await repository.create(budget);
    expect(await repository.findForPeriod('groceries', 2026, 12, 'TRY')).toEqual(budget);
    const updated = await repository.update(budget.id, { limitMinor: 600000 });
    expect(updated.limitMinor).toBe(600000);
    expect(await repository.listForPeriod(2026, 12)).toHaveLength(1);
    await expect(repository.create({ ...budget, id: 'duplicate-budget' })).rejects.toThrow('already exists');
    expect(await repository.delete(budget.id)).toBe(true);
  });

  it('calculates budget usage from actual expenses only and separates currencies', () => {
    const now = new Date().toISOString();
    const budget: BudgetDocument = {
      id: 'budget-groceries',
      categoryId: 'groceries',
      period: 'monthly',
      year: 2026,
      month: 12,
      limitMinor: 100000,
      currency: 'TRY',
      createdAt: now,
      updatedAt: now,
    };
    const items = [
      transaction({ id: 'expense-in-month', type: 'expense', categoryId: 'groceries', currency: 'TRY', amountMinor: 12500, date: '2026-12-01' }),
      transaction({ id: 'income-in-month', type: 'income', categoryId: 'groceries', currency: 'TRY', amountMinor: 90000, date: '2026-12-15' }),
      transaction({ id: 'other-category', type: 'expense', categoryId: 'bills', currency: 'TRY', amountMinor: 90000, date: '2026-12-20' }),
      transaction({ id: 'other-currency', type: 'expense', categoryId: 'groceries', currency: 'USD', amountMinor: 90000, date: '2026-12-20' }),
      transaction({ id: 'before-month', type: 'expense', categoryId: 'groceries', currency: 'TRY', amountMinor: 90000, date: '2026-11-30' }),
      transaction({ id: 'after-month', type: 'expense', categoryId: 'groceries', currency: 'TRY', amountMinor: 90000, date: '2027-01-01' }),
    ];
    expect(calculateBudgetUsage(budget, items)).toMatchObject({
      spentMinor: 12500,
      remainingMinor: 87500,
      percentageUsed: 12.5,
      isOverBudget: false,
    });
  });

  it('recalculates after transaction edits and deletions', () => {
    const now = new Date().toISOString();
    const budget: BudgetDocument = {
      id: 'budget-bills',
      categoryId: 'bills',
      period: 'monthly',
      year: 2026,
      month: 12,
      limitMinor: 50000,
      currency: 'TRY',
      createdAt: now,
      updatedAt: now,
    };
    const original = transaction({ id: 'editable', type: 'expense', categoryId: 'bills', currency: 'TRY', amountMinor: 30000, date: '2026-12-10' });
    expect(calculateBudgetUsage(budget, [original]).spentMinor).toBe(30000);
    const edited = { ...original, categoryId: 'groceries', amountMinor: 40000 };
    expect(calculateBudgetUsage(budget, [edited]).spentMinor).toBe(0);
    expect(calculateBudgetUsage(budget, []).spentMinor).toBe(0);
  });

  it('calculates monthly cash flow by currency and category spending', () => {
    const items = [
      transaction({ id: 'try-income', type: 'income', currency: 'TRY', amountMinor: 100000, date: '2026-12-05', categoryId: 'salary' }),
      transaction({ id: 'try-expense', type: 'expense', currency: 'TRY', amountMinor: 25000, date: '2026-12-10', categoryId: 'groceries' }),
      transaction({ id: 'usd-expense', type: 'expense', currency: 'USD', amountMinor: 5000, date: '2026-12-11', categoryId: 'groceries' }),
      transaction({ id: 'outside-month', type: 'expense', currency: 'TRY', amountMinor: 90000, date: '2026-11-30', categoryId: 'groceries' }),
    ];

    expect(calculateCashFlow(items, '2026-12-01', '2026-12-31')).toEqual([
      { currency: 'TRY', incomeMinor: 100000, expenseMinor: 25000, netMinor: 75000 },
      { currency: 'USD', incomeMinor: 0, expenseMinor: 5000, netMinor: -5000 },
    ]);
    expect(calculateCategorySpending(items, '2026-12-01', '2026-12-31')).toEqual([
      { currency: 'TRY', categoryId: 'groceries', spentMinor: 25000 },
      { currency: 'USD', categoryId: 'groceries', spentMinor: 5000 },
    ]);
  });

  it('calculates yearly summaries and dashboard consistency after edits', () => {
    expect(getYearDateRange(2026)).toEqual({ startDate: '2026-01-01', endDate: '2026-12-31' });
    expect(() => getYearDateRange(1999)).toThrow('valid report year');

    const original = transaction({ id: 'editable-report', type: 'expense', currency: 'TRY', amountMinor: 30000, date: '2026-05-10', categoryId: 'bills' });
    expect(calculateCashFlow([original], '2026-01-01', '2026-12-31')[0].expenseMinor).toBe(30000);
    expect(calculateCategorySpending([original], '2026-01-01', '2026-12-31')[0].spentMinor).toBe(30000);

    const edited = { ...original, amountMinor: 45000, categoryId: 'groceries', date: '2027-01-05' };
    expect(calculateCashFlow([edited], '2026-01-01', '2026-12-31')).toEqual([]);
    expect(calculateCategorySpending([edited], '2026-01-01', '2026-12-31')).toEqual([]);
  });

  it('handles month and year boundaries and validates budget input', () => {
    expect(getMonthDateRange(2024, 2)).toEqual({ startDate: '2024-02-01', endDate: '2024-02-29' });
    expect(getMonthDateRange(2026, 12)).toEqual({ startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(validateBudgetInput({
      categoryId: 'groceries',
      year: 2026,
      month: 12,
      limitMinor: 50000,
      currency: 'TRY',
    })).toEqual([]);
    expect(validateBudgetInput({
      categoryId: '',
      year: 2026,
      month: 13,
      limitMinor: 0,
      currency: 'try',
    }).length).toBeGreaterThan(0);
  });

  it('exports a complete versioned backup and restores it into an empty database', async () => {
    const sourceName = `backup-source-${Date.now()}`;
    const source = await initializeDatabase({ name: sourceName, storage: storage() });
    await seedDefaultCategories();
    await createCategoryRepository(source).create({
      id: 'backup-category',
      name: 'Backup category',
      type: 'expense',
      icon: 'tag',
      color: 'primary',
      isDefault: false,
      createdAt: '2026-12-06T10:00:00.000Z',
      updatedAt: '2026-12-06T10:00:00.000Z',
    });
    await createTransactionRepository(source).create(transaction({
      id: 'backup-transaction',
      categoryId: 'backup-category',
    }));
    await getOrCreateSettings();

    const backup = await createBackup(source);
    validateBackup(backup);
    expect(backup.format).toBe(BACKUP_FORMAT);
    expect(backup.backupVersion).toBe(BACKUP_VERSION);
    expect(backup.schemaVersion).toBe(APP_SCHEMA_VERSION);
    expect(backup.data.transactions).toHaveLength(1);
    expect(backup.data.categories.some(item => item.id === 'backup-category')).toBe(true);

    await closeDatabase();
    const target = await initializeDatabase({ name: `backup-target-${Date.now()}`, storage: storage() });
    let savedSnapshot: AppBackup | null = null;
    const store: SnapshotStore = {
      save: async snapshot => { savedSnapshot = snapshot; },
      load: async () => savedSnapshot,
    };

    await restoreBackup(backup, target, store);
    expect(await createTransactionRepository(target).getById('backup-transaction')).not.toBeNull();
    expect(await createCategoryRepository(target).getById('backup-category')).not.toBeNull();
  });

  it('rejects corrupt and unsupported backup files without restoring', async () => {
    const database = await initializeDatabase({ name: `backup-invalid-${Date.now()}`, storage: storage() });
    await createTransactionRepository(database).create(transaction({ id: 'existing-before-invalid' }));

    expect(() => validateBackup({ format: BACKUP_FORMAT })).toThrow('Backup version');
    expect(() => validateBackup({
      format: BACKUP_FORMAT,
      backupVersion: 999,
      schemaVersion: APP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: {},
    })).toThrow('Unsupported backup version');

    await expect(restoreBackup({
      format: BACKUP_FORMAT,
      backupVersion: BACKUP_VERSION,
      schemaVersion: APP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: { transactions: null },
    }, database)).rejects.toThrow();
    expect(await createTransactionRepository(database).getById('existing-before-invalid')).not.toBeNull();
  });

  it('recovers existing data after a restore insertion failure', async () => {
    const database = await initializeDatabase({ name: `backup-recovery-${Date.now()}`, storage: storage() });
    await createTransactionRepository(database).create(transaction({ id: 'recover-me' }));
    const backup = await createBackup(database);
    const invalid = JSON.parse(JSON.stringify(backup)) as AppBackup;
    invalid.data.categories.push({
      id: 'invalid-category',
      name: 'Invalid',
      type: 'invalid' as CategoryDocument['type'],
      icon: 'tag',
      color: 'primary',
      isDefault: false,
      createdAt: '2026-12-06T10:00:00.000Z',
      updatedAt: '2026-12-06T10:00:00.000Z',
    });
    let savedSnapshot: AppBackup | null = null;
    const store: SnapshotStore = {
      save: async snapshot => { savedSnapshot = snapshot; },
      load: async () => savedSnapshot,
    };

    await expect(restoreBackup(invalid, database, store)).rejects.toThrow('previous data was recovered safely');
    expect(savedSnapshot).not.toBeNull();
    expect(await createTransactionRepository(database).getById('recover-me')).not.toBeNull();
  });

  it('exports CSV with escaped fields, date-only values, minor units, and currency', () => {
    const csv = transactionsToCsv([
      transaction({
        id: 'csv',
        date: '2026-12-06',
        title: 'Market, "weekly"',
        description: '=SUM(A1:A2)',
        amountMinor: 12550,
        currency: 'TRY',
      }),
    ], 'tr-TR');

    expect(csv).toContain('"2026-12-06"');
    expect(csv).toContain('"Market, ""weekly"""');
    expect(csv).toContain("\"'=SUM(A1:A2)\"");
    expect(csv).toContain('"12550"');
    expect(csv).toContain('"125,50"');
    expect(csv).toContain('"TRY"');
  });
});
