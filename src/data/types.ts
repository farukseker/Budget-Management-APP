export type TransactionType = 'income' | 'expense';

export interface TransactionDocument {
  id: string;
  type: TransactionType;
  amountMinor: number;
  currency: string;
  date: string;
  categoryId: string;
  title: string;
  description: string;
  source: 'manual' | 'recurring' | 'subscription';
  recurringRuleId?: string;
  subscriptionId: string;
  occurrenceKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDocument {
  id: string;
  name: string;
  type: 'income' | 'expense' | 'both';
  icon: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringTransactionDocument {
  id: string;
  title: string;
  type: TransactionType;
  amountMinor: number;
  currency: string;
  categoryId: string;
  frequency: 'weekly' | 'monthly' | 'yearly' | 'custom';
  interval: number;
  startDate: string;
  nextDueDate: string;
  endDate?: string;
  dayOfMonth?: number;
  monthOfYear?: number;
  handlingMode: 'prompt' | 'automatic';
  status: 'active' | 'paused' | 'ended';
  lastProcessedOccurrenceKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionDocument {
  id: string;
  name: string;
  provider: string;
  categoryId: string;
  amountMinor: number;
  currency: string;
  billingInterval: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  intervalCount: number;
  dayOfMonth?: number;
  startDate: string;
  lastPaymentDate?: string;
  nextRenewalDate: string;
  endDate?: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired' | 'archived';
  customUnit?: 'day' | 'week' | 'month' | 'year';
  paymentMethodLabel?: string;
  website?: string;
  reminderDays: number[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetDocument {
  id: string;
  categoryId: string;
  period: 'monthly';
  year: number;
  month: number;
  limitMinor: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsDocument {
  id: 'app-settings';
  defaultCurrency: string;
  locale: string;
  timeZone: string;
  theme: 'light' | 'dark' | 'system';
  monthlyReminderEnabled: boolean;
  monthlyReminderDay: number;
  monthlyReminderTime: string;
  notificationPermissionState: 'unknown' | 'prompt' | 'granted' | 'denied';
  createdAt: string;
  updatedAt: string;
}
