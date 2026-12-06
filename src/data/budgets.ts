import type { BudgetDocument, TransactionDocument } from './types';

export interface BudgetUsage {
  budget: BudgetDocument;
  spentMinor: number;
  remainingMinor: number;
  percentageUsed: number;
  isOverBudget: boolean;
}

export function getMonthDateRange(year: number, month: number): { startDate: string; endDate: string } {
  const startDate = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const endDate = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { startDate, endDate };
}

export function calculateBudgetUsage(
  budget: BudgetDocument,
  transactions: TransactionDocument[],
): BudgetUsage {
  const { startDate, endDate } = getMonthDateRange(budget.year, budget.month);
  const spentMinor = transactions.reduce((total, transaction) => {
    if (
      transaction.type === 'expense'
      && transaction.categoryId === budget.categoryId
      && transaction.currency === budget.currency
      && transaction.date >= startDate
      && transaction.date <= endDate
    ) {
      return total + transaction.amountMinor;
    }
    return total;
  }, 0);
  const remainingMinor = budget.limitMinor - spentMinor;
  const percentageUsed = budget.limitMinor > 0
    ? Number((BigInt(spentMinor) * 10000n) / BigInt(budget.limitMinor)) / 100
    : 0;
  return {
    budget,
    spentMinor,
    remainingMinor,
    percentageUsed,
    isOverBudget: remainingMinor < 0,
  };
}

export function validateBudgetInput(input: Pick<BudgetDocument, 'categoryId' | 'year' | 'month' | 'limitMinor' | 'currency'>): string[] {
  const errors: string[] = [];
  if (!input.categoryId) errors.push('Select a category');
  if (!Number.isInteger(input.year) || input.year < 2000 || input.year > 2100) errors.push('Enter a valid year');
  if (!Number.isInteger(input.month) || input.month < 1 || input.month > 12) errors.push('Enter a valid month');
  if (!Number.isSafeInteger(input.limitMinor) || input.limitMinor <= 0) errors.push('Limit must be a positive whole minor-unit value');
  if (!/^[A-Z]{3}$/.test(input.currency)) errors.push('Currency must be a three-letter ISO code');
  return errors;
}
