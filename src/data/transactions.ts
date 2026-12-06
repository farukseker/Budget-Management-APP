import type { TransactionDocument, TransactionType } from './types';

export interface TransactionInput {
  type: TransactionType;
  amountMinor: number;
  currency: string;
  date: string;
  categoryId: string;
  title: string;
  description: string;
}

export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  type?: TransactionType | 'all';
  categoryId?: string | 'all';
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month - 1
    && parsed.getUTCDate() === day;
}

export function validateTransactionInput(input: TransactionInput): string[] {
  const errors: string[] = [];
  if (input.type !== 'income' && input.type !== 'expense') errors.push('Select a transaction type');
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) errors.push('Amount must be a positive whole minor-unit value');
  if (!/^[A-Z]{3}$/.test(input.currency)) errors.push('Currency must be a three-letter ISO code');
  if (!isValidDateOnly(input.date)) errors.push('Enter a valid transaction date');
  if (!input.categoryId.trim()) errors.push('Select a category');
  if (!input.title.trim()) errors.push('Enter a title');
  return errors;
}

export function filterAndSortTransactions(
  transactions: TransactionDocument[],
  filter: TransactionFilter = {},
): TransactionDocument[] {
  return transactions
    .filter((transaction) => {
      if (filter.type && filter.type !== 'all' && transaction.type !== filter.type) return false;
      if (filter.categoryId && filter.categoryId !== 'all' && transaction.categoryId !== filter.categoryId) return false;
      if (filter.startDate && transaction.date < filter.startDate) return false;
      if (filter.endDate && transaction.date > filter.endDate) return false;
      return true;
    })
    .sort((left, right) => {
      const dateComparison = right.date.localeCompare(left.date);
      return dateComparison !== 0 ? dateComparison : right.createdAt.localeCompare(left.createdAt);
    });
}
