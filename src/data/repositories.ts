import type { RxDocument } from 'rxdb';
import { initializeDatabase, type AppDatabase } from './database';
import type { CategoryDocument, SettingsDocument, TransactionDocument } from './types';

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
