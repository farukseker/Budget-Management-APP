import type { RxJsonSchema } from 'rxdb';
import type { BudgetDocument, CategoryDocument, RecurringTransactionDocument, SettingsDocument, SubscriptionDocument, TransactionDocument } from './types';

const isoTimestamp = { type: 'string', maxLength: 40 };

export const transactionSchema: RxJsonSchema<TransactionDocument> = {
  version: 1,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'type', 'amountMinor', 'currency', 'date', 'categoryId', 'title', 'description', 'source', 'subscriptionId', 'occurrenceKey', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', maxLength: 100 },
    type: { type: 'string', enum: ['income', 'expense'], maxLength: 7 },
    amountMinor: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
    currency: { type: 'string', minLength: 3, maxLength: 3 },
    date: { type: 'string', maxLength: 10 },
    categoryId: { type: 'string', maxLength: 100 },
    title: { type: 'string', maxLength: 200 },
    description: { type: 'string', maxLength: 1000 },
    source: { type: 'string', enum: ['manual', 'recurring', 'subscription'] },
    recurringRuleId: { type: 'string', maxLength: 100 },
    subscriptionId: { type: 'string', maxLength: 100 },
    occurrenceKey: { type: 'string', maxLength: 200 },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
  indexes: ['date', 'type', 'categoryId', 'subscriptionId', 'occurrenceKey'],
};

export const categorySchema: RxJsonSchema<CategoryDocument> = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'name', 'type', 'icon', 'color', 'isDefault', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string', maxLength: 100 },
    type: { type: 'string', enum: ['income', 'expense', 'both'], maxLength: 7 },
    icon: { type: 'string', maxLength: 100 },
    color: { type: 'string', maxLength: 20 },
    isDefault: { type: 'boolean' },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
  indexes: ['type'],
};

export const recurringTransactionSchema: RxJsonSchema<RecurringTransactionDocument> = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'title', 'type', 'amountMinor', 'currency', 'categoryId', 'frequency', 'interval', 'startDate', 'nextDueDate', 'handlingMode', 'status', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', maxLength: 100 },
    title: { type: 'string', maxLength: 200 },
    type: { type: 'string', enum: ['income', 'expense'], maxLength: 7 },
    amountMinor: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
    currency: { type: 'string', minLength: 3, maxLength: 3 },
    categoryId: { type: 'string', maxLength: 100 },
    frequency: { type: 'string', enum: ['weekly', 'monthly', 'yearly', 'custom'], maxLength: 7 },
    interval: { type: 'integer', minimum: 1 },
    startDate: { type: 'string', maxLength: 10 },
    nextDueDate: { type: 'string', maxLength: 10 },
    endDate: { type: 'string', maxLength: 10 },
    dayOfMonth: { type: 'integer', minimum: 1, maximum: 31 },
    monthOfYear: { type: 'integer', minimum: 1, maximum: 12 },
    handlingMode: { type: 'string', enum: ['prompt', 'automatic'] },
    status: { type: 'string', enum: ['active', 'paused', 'ended'], maxLength: 6 },
    lastProcessedOccurrenceKey: { type: 'string', maxLength: 200 },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
  indexes: ['status', 'nextDueDate'],
};

export const subscriptionSchema: RxJsonSchema<SubscriptionDocument> = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'name', 'provider', 'categoryId', 'amountMinor', 'currency', 'billingInterval', 'intervalCount', 'startDate', 'nextRenewalDate', 'status', 'reminderDays', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string', maxLength: 200 },
    provider: { type: 'string', maxLength: 200 },
    categoryId: { type: 'string', maxLength: 100 },
    amountMinor: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
    currency: { type: 'string', minLength: 3, maxLength: 3 },
    billingInterval: { type: 'string', enum: ['weekly', 'monthly', 'quarterly', 'yearly', 'custom'], maxLength: 9 },
    intervalCount: { type: 'integer', minimum: 1 },
    dayOfMonth: { type: 'integer', minimum: 1, maximum: 31 },
    startDate: { type: 'string', maxLength: 10 },
    lastPaymentDate: { type: 'string', maxLength: 10 },
    nextRenewalDate: { type: 'string', maxLength: 10 },
    endDate: { type: 'string', maxLength: 10 },
    status: { type: 'string', enum: ['active', 'paused', 'cancelled', 'expired', 'archived'], maxLength: 9 },
    customUnit: { type: 'string', enum: ['day', 'week', 'month', 'year'], maxLength: 5 },
    paymentMethodLabel: { type: 'string', maxLength: 100 },
    website: { type: 'string', maxLength: 500 },
    reminderDays: { type: 'array', items: { type: 'integer', minimum: 0 }, uniqueItems: true },
    notes: { type: 'string', maxLength: 2000 },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
  indexes: ['status', 'nextRenewalDate'],
};

export const budgetSchema: RxJsonSchema<BudgetDocument> = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'categoryId', 'period', 'year', 'month', 'limitMinor', 'currency', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', maxLength: 100 },
    categoryId: { type: 'string', maxLength: 100 },
    period: { type: 'string', enum: ['monthly'] },
    year: { type: 'integer', minimum: 2000, maximum: 2100, multipleOf: 1 },
    month: { type: 'integer', minimum: 1, maximum: 12, multipleOf: 1 },
    limitMinor: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
    currency: { type: 'string', minLength: 3, maxLength: 3 },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
  indexes: ['year', 'month', 'categoryId'],
};

export const settingsSchema: RxJsonSchema<SettingsDocument> = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  required: ['id', 'defaultCurrency', 'locale', 'timeZone', 'theme', 'monthlyReminderEnabled', 'monthlyReminderDay', 'monthlyReminderTime', 'notificationPermissionState', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', const: 'app-settings', maxLength: 20 },
    defaultCurrency: { type: 'string', minLength: 3, maxLength: 3 },
    locale: { type: 'string', maxLength: 20 },
    timeZone: { type: 'string', maxLength: 100 },
    theme: { type: 'string', enum: ['light', 'dark', 'system'] },
    monthlyReminderEnabled: { type: 'boolean' },
    monthlyReminderDay: { type: 'integer', minimum: 1, maximum: 31 },
    monthlyReminderTime: { type: 'string', maxLength: 5 },
    notificationPermissionState: { type: 'string', enum: ['unknown', 'prompt', 'granted', 'denied'] },
    createdAt: isoTimestamp,
    updatedAt: isoTimestamp,
  },
};
