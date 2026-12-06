import type { RecurringTransactionDocument, TransactionDocument, TransactionType } from './types';

export interface RecurringTransactionInput {
  title: string;
  type: TransactionType;
  amountMinor: number;
  currency: string;
  categoryId: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  interval: number;
  startDate: string;
  endDate?: string;
  dayOfMonth?: number;
  monthOfYear?: number;
  handlingMode: 'prompt' | 'automatic';
}

export interface DueOccurrence {
  rule: RecurringTransactionDocument;
  date: string;
  occurrenceKey: string;
}

function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatDateOnly(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, '0')}-${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}`;
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseDateOnly(value);
  return formatDateOnly(date) === value;
}

export function validateRecurringInput(input: RecurringTransactionInput): string[] {
  const errors: string[] = [];
  if (!input.title.trim()) errors.push('Enter a title');
  if (input.type !== 'income' && input.type !== 'expense') errors.push('Select a transaction type');
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) errors.push('Amount must be a positive whole minor-unit value');
  if (!/^[A-Z]{3}$/.test(input.currency)) errors.push('Currency must be a three-letter ISO code');
  if (!input.categoryId.trim()) errors.push('Select a category');
  if (!isValidDateOnly(input.startDate)) errors.push('Enter a valid start date');
  if (input.endDate && !isValidDateOnly(input.endDate)) errors.push('Enter a valid end date');
  if (input.endDate && input.endDate < input.startDate) errors.push('End date cannot be before the start date');
  if (!Number.isSafeInteger(input.interval) || input.interval < 1) errors.push('Interval must be at least 1');
  if (input.handlingMode !== 'prompt' && input.handlingMode !== 'automatic') errors.push('Select a handling mode');
  return errors;
}

export function clampDay(year: number, monthIndex: number, day: number): string {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return formatDateOnly(new Date(Date.UTC(year, monthIndex, Math.min(day, lastDay))));
}

export function addScheduleInterval(date: string, rule: Pick<RecurringTransactionDocument, 'frequency' | 'interval' | 'dayOfMonth' | 'monthOfYear'>): string {
  const current = parseDateOnly(date);
  const year = current.getUTCFullYear();
  const monthIndex = current.getUTCMonth();

  if (rule.frequency === 'weekly') {
    const next = new Date(current);
    next.setUTCDate(next.getUTCDate() + (7 * rule.interval));
    return formatDateOnly(next);
  }

  if (rule.frequency === 'monthly') {
    const anchorDay = rule.dayOfMonth ?? (current.getUTCDate());
    const totalMonths = monthIndex + rule.interval;
    const nextYear = year + Math.floor(totalMonths / 12);
    const nextMonth = ((totalMonths % 12) + 12) % 12;
    return clampDay(nextYear, nextMonth, anchorDay);
  }

  if (rule.frequency === 'yearly') {
    const nextYear = year + rule.interval;
    const monthIndexForYear = (rule.monthOfYear ?? monthIndex + 1) - 1;
    const anchorDay = rule.dayOfMonth ?? current.getUTCDate();
    return clampDay(nextYear, monthIndexForYear, anchorDay);
  }

  return date;
}

export function occurrenceKey(ruleId: string, date: string): string {
  return `recurring:${ruleId}:${date}`;
}

export function getDueOccurrences(rules: RecurringTransactionDocument[], asOfDate: string): DueOccurrence[] {
  if (!isValidDateOnly(asOfDate)) return [];

  const due: DueOccurrence[] = [];
  for (const rule of rules) {
    if (rule.status !== 'active') continue;
    if (rule.nextDueDate < rule.startDate) continue;
    if (rule.endDate && rule.nextDueDate > rule.endDate) continue;

    let occurrenceDate = rule.nextDueDate;
    while (occurrenceDate <= asOfDate && (!rule.endDate || occurrenceDate <= rule.endDate)) {
      due.push({
        rule,
        date: occurrenceDate,
        occurrenceKey: occurrenceKey(rule.id, occurrenceDate),
      });
      occurrenceDate = addScheduleInterval(occurrenceDate, rule);
    }
  }
  return due.sort((left, right) => left.date.localeCompare(right.date) || left.rule.id.localeCompare(right.rule.id));
}

export function createRecurringTransactionFromOccurrence(
  rule: RecurringTransactionDocument,
  occurrenceDate: string,
  overrides: Partial<Pick<TransactionDocument, 'amountMinor' | 'title' | 'description' | 'date'>> = {},
): TransactionDocument {
  const now = new Date().toISOString();
  return {
    id: createOccurrenceTransactionId(rule.id, occurrenceDate),
    type: rule.type,
    amountMinor: overrides.amountMinor ?? rule.amountMinor,
    currency: rule.currency,
    date: overrides.date ?? occurrenceDate,
    categoryId: rule.categoryId,
    title: overrides.title ?? rule.title,
    description: overrides.description ?? '',
    source: 'recurring',
    recurringRuleId: rule.id,
    subscriptionId: '',
    occurrenceKey: occurrenceKey(rule.id, occurrenceDate),
    createdAt: now,
    updatedAt: now,
  };
}

export function createOccurrenceTransactionId(ruleId: string, occurrenceDate: string): string {
  return `recurring-tx:${ruleId}:${occurrenceDate}`;
}
