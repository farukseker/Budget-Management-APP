import type { RxDocument } from 'rxdb';
import { initializeDatabase, type AppDatabase } from './database';
import type { BudgetDocument, CategoryDocument, RecurringTransactionDocument, SettingsDocument, SubscriptionDocument, TransactionDocument } from './types';
import { addScheduleInterval, createRecurringTransactionFromOccurrence, getDueOccurrences, occurrenceKey, type DueOccurrence } from './recurring';
import { addSubscriptionInterval, createSubscriptionPaymentTransaction, subscriptionPaymentOccurrenceKey } from './subscriptions';

export interface DocumentRepository<TDocument extends { id: string }> {
  create(document: TDocument): Promise<TDocument>;
  getById(id: string): Promise<TDocument | null>;
  list(): Promise<TDocument[]>;
  update(id: string, changes: Partial<Omit<TDocument, 'id'>>): Promise<TDocument>;
  delete(id: string): Promise<boolean>;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function toPlainDocument<TDocument>(document: RxDocument<TDocument>): TDocument {
  return document.toJSON() as TDocument;
}

export function createTransactionRepository(database?: AppDatabase): DocumentRepository<TransactionDocument> & {
  findByOccurrenceKey(occurrenceKey: string): Promise<TransactionDocument | null>;
} {
  return {
    async create(document) {
      const db = database ?? await initializeDatabase();
      const existing = await db.transactions.findOne(document.id).exec();
      if (existing) throw new Error('A transaction with this id already exists');
      const inserted = await db.transactions.insert(document);
      return toPlainDocument(inserted);
    },
    async getById(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.transactions.findOne(id).exec();
      return document ? toPlainDocument(document) : null;
    },
    async list() {
      const db = database ?? await initializeDatabase();
      const documents = await db.transactions.find().exec();
      return documents.map(toPlainDocument);
    },
    async update(id, changes) {
      const db = database ?? await initializeDatabase();
      const document = await db.transactions.findOne(id).exec();
      if (!document) throw new Error('Transaction not found');
      const updated = await document.patch({
        ...changes,
        updatedAt: new Date().toISOString(),
      });
      return toPlainDocument(updated);
    },
    async delete(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.transactions.findOne(id).exec();
      if (!document) return false;
      await document.remove();
      return true;
    },
    async findByOccurrenceKey(occurrenceKey) {
      const db = database ?? await initializeDatabase();
      const document = await db.transactions.findOne({
        selector: { occurrenceKey },
      }).exec();
      return document ? toPlainDocument(document) : null;
    },
  };
}

export function createCategoryRepository(database?: AppDatabase): DocumentRepository<CategoryDocument> & {
  deleteWithReassignment(id: string, reassignmentCategoryId: string): Promise<{ deleted: boolean; reassigned: number }>;
} {
  return {
    async create(document) {
      const db = database ?? await initializeDatabase();
      const existing = await db.categories.findOne(document.id).exec();
      if (existing) throw new Error('A category with this id already exists');
      const inserted = await db.categories.insert(document);
      return toPlainDocument(inserted);
    },
    async getById(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.categories.findOne(id).exec();
      return document ? toPlainDocument(document) : null;
    },
    async list() {
      const db = database ?? await initializeDatabase();
      const documents = await db.categories.find().exec();
      return documents.map(toPlainDocument);
    },
    async update(id, changes) {
      const db = database ?? await initializeDatabase();
      const document = await db.categories.findOne(id).exec();
      if (!document) throw new Error('Category not found');
      const updated = await document.patch({
        ...changes,
        updatedAt: new Date().toISOString(),
      });
      return toPlainDocument(updated);
    },
    async delete(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.categories.findOne(id).exec();
      if (!document) return false;
      if (document.isDefault) throw new Error('Default categories cannot be deleted');
      const referenced = await db.transactions.find({
        selector: { categoryId: id },
      }).exec();
      if (referenced.length > 0) throw new Error('Category is referenced by transactions');
      const referencedBudgets = await db.budgets.find({
        selector: { categoryId: id },
      }).exec();
      if (referencedBudgets.length > 0) throw new Error('Category is referenced by budgets');
      await document.remove();
      return true;
    },
    async deleteWithReassignment(id, reassignmentCategoryId) {
      const db = database ?? await initializeDatabase();
      const document = await db.categories.findOne(id).exec();
      if (!document) return { deleted: false, reassigned: 0 };
      if (document.isDefault) throw new Error('Default categories cannot be deleted');
      if (!reassignmentCategoryId || reassignmentCategoryId === id) {
        throw new Error('Choose a different category for reassignment');
      }
      const replacement = await db.categories.findOne(reassignmentCategoryId).exec();
      if (!replacement) throw new Error('Reassignment category not found');

      const referenced = await db.transactions.find({
        selector: { categoryId: id },
      }).exec();
      for (const transaction of referenced) {
        await transaction.patch({
          categoryId: reassignmentCategoryId,
          updatedAt: new Date().toISOString(),
        });
      }
      const referencedBudgets = await db.budgets.find({
        selector: { categoryId: id },
      }).exec();
      for (const budget of referencedBudgets) {
        await budget.patch({
          categoryId: reassignmentCategoryId,
          updatedAt: new Date().toISOString(),
        });
      }
      await document.remove();
      return { deleted: true, reassigned: referenced.length };
    },
  };
}

export async function seedDefaultCategories(): Promise<CategoryDocument[]> {
  const db = await initializeDatabase();
  const now = new Date().toISOString();
  const defaults: CategoryDocument[] = [
    { id: 'uncategorized', name: 'Uncategorized', type: 'both', icon: 'tag', color: 'neutral', isDefault: true, createdAt: now, updatedAt: now },
    { id: 'salary', name: 'Salary', type: 'income', icon: 'wallet', color: 'success', isDefault: true, createdAt: now, updatedAt: now },
    { id: 'freelance', name: 'Freelance', type: 'income', icon: 'briefcase', color: 'success', isDefault: true, createdAt: now, updatedAt: now },
    { id: 'groceries', name: 'Groceries', type: 'expense', icon: 'cart', color: 'primary', isDefault: true, createdAt: now, updatedAt: now },
    { id: 'transport', name: 'Transport', type: 'expense', icon: 'car', color: 'info', isDefault: true, createdAt: now, updatedAt: now },
    { id: 'bills', name: 'Bills', type: 'expense', icon: 'receipt', color: 'warning', isDefault: true, createdAt: now, updatedAt: now },
  ];

  const repository = createCategoryRepository(db);
  for (const category of defaults) {
    if (!await repository.getById(category.id)) await repository.create(category);
  }
  return repository.list();
}

export async function getOrCreateSettings(): Promise<SettingsDocument> {
  const db = await initializeDatabase();
  const existing = await db.settings.findOne('app-settings').exec();
  if (existing) return toPlainDocument(existing);

  const now = new Date().toISOString();
  const settings: SettingsDocument = {
    id: 'app-settings',
    defaultCurrency: 'TRY',
    locale: 'tr-TR',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    theme: 'system',
    monthlyReminderEnabled: false,
    monthlyReminderDay: 1,
    monthlyReminderTime: '09:00',
    notificationPermissionState: 'unknown',
    createdAt: now,
    updatedAt: now,
  };
  const inserted = await db.settings.insert(settings);
  return toPlainDocument(inserted);
}

export async function updateSettings(changes: Partial<Omit<SettingsDocument, 'id'>>): Promise<SettingsDocument> {
  const db = await initializeDatabase();
  const existing = await db.settings.findOne('app-settings').exec();
  if (!existing) return getOrCreateSettings();
  const updated = await existing.patch({
    ...changes,
    updatedAt: new Date().toISOString(),
  });
  return toPlainDocument(updated);
}

export function createRecurringTransactionRepository(database?: AppDatabase): DocumentRepository<RecurringTransactionDocument> & {
  pause(id: string): Promise<RecurringTransactionDocument>;
  resume(id: string): Promise<RecurringTransactionDocument>;
  end(id: string, endDate?: string): Promise<RecurringTransactionDocument>;
  processAutomatic(asOfDate: string): Promise<number>;
  listDue(asOfDate: string): Promise<DueOccurrence[]>;
  confirmOccurrence(ruleId: string, occurrenceDate: string, overrides?: Partial<Pick<TransactionDocument, 'amountMinor' | 'title' | 'description' | 'date'>>): Promise<TransactionDocument>;
  skipOccurrence(ruleId: string, occurrenceDate: string): Promise<void>;
} {
  return {
    async create(document) {
      const db = database ?? await initializeDatabase();
      const existing = await db.recurring_transactions.findOne(document.id).exec();
      if (existing) throw new Error('A recurring rule with this id already exists');
      const inserted = await db.recurring_transactions.insert(document);
      return toPlainDocument(inserted);
    },
    async getById(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.recurring_transactions.findOne(id).exec();
      return document ? toPlainDocument(document) : null;
    },
    async list() {
      const db = database ?? await initializeDatabase();
      const documents = await db.recurring_transactions.find().exec();
      return documents.map(toPlainDocument);
    },
    async update(id, changes) {
      const db = database ?? await initializeDatabase();
      const document = await db.recurring_transactions.findOne(id).exec();
      if (!document) throw new Error('Recurring rule not found');
      const updated = await document.patch({
        ...changes,
        updatedAt: new Date().toISOString(),
      });
      return toPlainDocument(updated);
    },
    async delete(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.recurring_transactions.findOne(id).exec();
      if (!document) return false;
      await document.remove();
      return true;
    },
    async pause(id) {
      return this.update(id, { status: 'paused' });
    },
    async resume(id) {
      const rule = await this.getById(id);
      if (!rule) throw new Error('Recurring rule not found');
      if (rule.status === 'ended') throw new Error('Ended recurring rules cannot be resumed');
      return this.update(id, { status: 'active' });
    },
    async end(id, endDate) {
      const rule = await this.getById(id);
      if (!rule) throw new Error('Recurring rule not found');
      return this.update(id, {
        status: 'ended',
        endDate: endDate ?? new Date().toISOString().slice(0, 10),
      });
    },
    async processAutomatic(asOfDate) {
      const db = database ?? await initializeDatabase();
      const rules = await this.list();
      const due = getDueOccurrences(rules, asOfDate);
      const transactionRepository = createTransactionRepository(db);
      let created = 0;

      for (const item of due) {
        if (item.rule.handlingMode !== 'automatic') continue;
        if (item.rule.status !== 'active') continue;
        if (await transactionRepository.findByOccurrenceKey(item.occurrenceKey)) {
          await this.update(item.rule.id, {
            nextDueDate: addScheduleInterval(item.date, item.rule),
            lastProcessedOccurrenceKey: item.occurrenceKey,
          });
          continue;
        }
        const transaction = createRecurringTransactionFromOccurrence(item.rule, item.date);
        await transactionRepository.create(transaction);
        await this.update(item.rule.id, {
          nextDueDate: addScheduleInterval(item.date, item.rule),
          lastProcessedOccurrenceKey: item.occurrenceKey,
        });
        created++;
      }
      return created;
    },
    async listDue(asOfDate) {
      const rules = await this.list();
      return getDueOccurrences(rules, asOfDate);
    },
    async confirmOccurrence(ruleId, occurrenceDate, overrides) {
      const db = database ?? await initializeDatabase();
      const rule = await this.getById(ruleId);
      if (!rule) throw new Error('Recurring rule not found');
      if (rule.status !== 'active') throw new Error('Paused or ended recurring rules cannot be confirmed');

      const key = occurrenceKey(ruleId, occurrenceDate);
      const transactionRepository = createTransactionRepository(db);
      const existing = await transactionRepository.findByOccurrenceKey(key);
      if (existing) {
        await this.update(ruleId, {
          nextDueDate: addScheduleInterval(occurrenceDate, rule),
          lastProcessedOccurrenceKey: key,
        });
        return existing;
      }

      const transaction = createRecurringTransactionFromOccurrence(rule, occurrenceDate, overrides);
      const created = await transactionRepository.create(transaction);
      await this.update(ruleId, {
        nextDueDate: addScheduleInterval(occurrenceDate, rule),
        lastProcessedOccurrenceKey: key,
      });
      return created;
    },
    async skipOccurrence(ruleId, occurrenceDate) {
      const rule = await this.getById(ruleId);
      if (!rule) throw new Error('Recurring rule not found');
      if (rule.status !== 'active') throw new Error('Paused or ended recurring rules cannot be skipped');
      const key = occurrenceKey(ruleId, occurrenceDate);
      await this.update(ruleId, {
        nextDueDate: addScheduleInterval(occurrenceDate, rule),
        lastProcessedOccurrenceKey: key,
      });
    },
  };
}

export function createSubscriptionRepository(database?: AppDatabase): DocumentRepository<SubscriptionDocument> & {
  pause(id: string): Promise<SubscriptionDocument>;
  resume(id: string): Promise<SubscriptionDocument>;
  cancel(id: string, effectiveDate: string): Promise<SubscriptionDocument>;
  archive(id: string): Promise<SubscriptionDocument>;
  recordPayment(id: string, paymentDate: string, billingPeriodDate?: string): Promise<{ transaction: TransactionDocument; subscription: SubscriptionDocument; duplicate: boolean }>;
} {
  return {
    async create(document) {
      const db = database ?? await initializeDatabase();
      const existing = await db.subscriptions.findOne(document.id).exec();
      if (existing) throw new Error('A subscription with this id already exists');
      const inserted = await db.subscriptions.insert(document);
      return toPlainDocument(inserted);
    },
    async getById(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.subscriptions.findOne(id).exec();
      return document ? toPlainDocument(document) : null;
    },
    async list() {
      const db = database ?? await initializeDatabase();
      const documents = await db.subscriptions.find().exec();
      return documents.map(toPlainDocument);
    },
    async update(id, changes) {
      const db = database ?? await initializeDatabase();
      const document = await db.subscriptions.findOne(id).exec();
      if (!document) throw new Error('Subscription not found');
      const updated = await document.patch({
        ...changes,
        updatedAt: new Date().toISOString(),
      });
      return toPlainDocument(updated);
    },
    async delete(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.subscriptions.findOne(id).exec();
      if (!document) return false;
      await document.remove();
      return true;
    },
    async pause(id) {
      return this.update(id, { status: 'paused' });
    },
    async resume(id) {
      const subscription = await this.getById(id);
      if (!subscription) throw new Error('Subscription not found');
      if (subscription.status === 'cancelled' || subscription.status === 'archived') {
        throw new Error('Cancelled or archived subscriptions cannot be resumed');
      }
      let nextRenewalDate = subscription.nextRenewalDate;
      const today = new Date().toISOString().slice(0, 10);
      while (nextRenewalDate < today) {
        const advanced = addSubscriptionInterval(nextRenewalDate, subscription);
        if (advanced <= nextRenewalDate) break;
        nextRenewalDate = advanced;
      }
      return this.update(id, { status: 'active', nextRenewalDate });
    },
    async cancel(id, effectiveDate) {
      return this.update(id, {
        status: 'cancelled',
        endDate: effectiveDate,
      });
    },
    async archive(id) {
      return this.update(id, { status: 'archived' });
    },
    async recordPayment(id, paymentDate, billingPeriodDate) {
      const db = database ?? await initializeDatabase();
      const subscription = await this.getById(id);
      if (!subscription) throw new Error('Subscription not found');
      if (subscription.status !== 'active') throw new Error('Only active subscriptions can record payments');

      if (!billingPeriodDate && subscription.lastPaymentDate === paymentDate) {
        const existingForDate = await db.transactions.find({
          selector: { subscriptionId: id, date: paymentDate, source: 'subscription' },
        }).exec();
        if (existingForDate.length > 0) {
          return { transaction: toPlainDocument(existingForDate[0]), subscription, duplicate: true };
        }
      }

      const periodDate = billingPeriodDate ?? subscription.nextRenewalDate;
      const key = subscriptionPaymentOccurrenceKey(subscription.id, periodDate);
      const transactionRepository = createTransactionRepository(db);
      const existing = await transactionRepository.findByOccurrenceKey(key);
      if (existing) {
        return { transaction: existing, subscription, duplicate: true };
      }

      const transaction = createSubscriptionPaymentTransaction(subscription, paymentDate, periodDate);
      const created = await transactionRepository.create(transaction);
      const nextRenewalDate = addSubscriptionInterval(periodDate, subscription);
      const updated = await this.update(id, {
        lastPaymentDate: paymentDate,
        nextRenewalDate: nextRenewalDate,
      });
      return { transaction: created, subscription: updated, duplicate: false };
    },
  };
}

export function createBudgetRepository(database?: AppDatabase): DocumentRepository<BudgetDocument> & {
  findForPeriod(categoryId: string, year: number, month: number, currency: string): Promise<BudgetDocument | null>;
  listForPeriod(year: number, month: number): Promise<BudgetDocument[]>;
} {
  return {
    async create(document) {
      const db = database ?? await initializeDatabase();
      const existing = await db.budgets.findOne(document.id).exec();
      if (existing) throw new Error('A budget with this id already exists');
      const duplicate = await db.budgets.findOne({
        selector: {
          categoryId: document.categoryId,
          year: document.year,
          month: document.month,
          currency: document.currency,
        },
      }).exec();
      if (duplicate) throw new Error('A budget already exists for this category, period, and currency');
      const inserted = await db.budgets.insert(document);
      return toPlainDocument(inserted);
    },
    async getById(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.budgets.findOne(id).exec();
      return document ? toPlainDocument(document) : null;
    },
    async list() {
      const db = database ?? await initializeDatabase();
      const documents = await db.budgets.find().exec();
      return documents.map(toPlainDocument);
    },
    async update(id, changes) {
      const db = database ?? await initializeDatabase();
      const document = await db.budgets.findOne(id).exec();
      if (!document) throw new Error('Budget not found');
      const nextCategoryId = changes.categoryId ?? document.categoryId;
      const nextYear = changes.year ?? document.year;
      const nextMonth = changes.month ?? document.month;
      const nextCurrency = changes.currency ?? document.currency;
      const duplicate = await db.budgets.findOne({
        selector: {
          categoryId: nextCategoryId,
          year: nextYear,
          month: nextMonth,
          currency: nextCurrency,
        },
      }).exec();
      if (duplicate && duplicate.id !== id) {
        throw new Error('A budget already exists for this category, period, and currency');
      }
      const updated = await document.patch({
        ...changes,
        updatedAt: new Date().toISOString(),
      });
      return toPlainDocument(updated);
    },
    async delete(id) {
      const db = database ?? await initializeDatabase();
      const document = await db.budgets.findOne(id).exec();
      if (!document) return false;
      await document.remove();
      return true;
    },
    async findForPeriod(categoryId, year, month, currency) {
      const db = database ?? await initializeDatabase();
      const document = await db.budgets.findOne({
        selector: { categoryId, year, month, currency },
      }).exec();
      return document ? toPlainDocument(document) : null;
    },
    async listForPeriod(year, month) {
      const db = database ?? await initializeDatabase();
      const documents = await db.budgets.find({
        selector: { year, month },
      }).exec();
      return documents.map(toPlainDocument);
    },
  };
}
