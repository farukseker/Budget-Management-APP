import type { BudgetDocument, TransactionDocument } from './types';

export interface CurrencyCashFlow {
  currency: string;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
}

export interface CategorySpending {
  currency: string;
  categoryId: string;
  spentMinor: number;
}

export function calculateCashFlow(
  transactions: TransactionDocument[],
  startDate: string,
  endDate: string,
): CurrencyCashFlow[] {
  const totals = new Map<string, { incomeMinor: number; expenseMinor: number }>();

  for (const transaction of transactions) {
    if (transaction.date < startDate || transaction.date > endDate) continue;
    const total = totals.get(transaction.currency) ?? { incomeMinor: 0, expenseMinor: 0 };
    if (transaction.type === 'income') total.incomeMinor += transaction.amountMinor;
    if (transaction.type === 'expense') total.expenseMinor += transaction.amountMinor;
    totals.set(transaction.currency, total);
  }

  return Array.from(totals.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([currency, total]) => ({
      currency,
      incomeMinor: total.incomeMinor,
      expenseMinor: total.expenseMinor,
      netMinor: total.incomeMinor - total.expenseMinor,
    }));
}

export function calculateCategorySpending(
  transactions: TransactionDocument[],
  startDate: string,
  endDate: string,
): CategorySpending[] {
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    if (
      transaction.type !== 'expense'
      || transaction.date < startDate
      || transaction.date > endDate
    ) continue;
    const key = `${transaction.currency}\u0000${transaction.categoryId}`;
    totals.set(key, (totals.get(key) ?? 0) + transaction.amountMinor);
  }

  return Array.from(totals.entries())
    .map(([key, spentMinor]) => {
      const separator = key.indexOf('\u0000');
      return {
        currency: key.slice(0, separator),
        categoryId: key.slice(separator + 1),
        spentMinor,
      };
    })
    .sort((left, right) =>
      left.currency.localeCompare(right.currency)
      || right.spentMinor - left.spentMinor
    );
}

export function getYearDateRange(year: number): { startDate: string; endDate: string } {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error('Enter a valid report year');
  }
  return {
    startDate: `${year}-01-01`,
    endDate: `${year}-12-31`,
  };
}

export function isBudgetInRange(
  budget: BudgetDocument,
  startDate: string,
  endDate: string,
): boolean {
  const budgetStart = `${budget.year}-${String(budget.month).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(budget.year, budget.month, 0)).getUTCDate();
  const budgetEnd = `${budget.year}-${String(budget.month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return budgetStart <= endDate && budgetEnd >= startDate;
}
