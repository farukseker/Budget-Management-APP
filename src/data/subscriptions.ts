import type { SubscriptionDocument, TransactionDocument } from './types';
import { isValidDateOnly } from './recurring';

export interface SubscriptionInput {
  name: string;
  provider: string;
  categoryId: string;
  amountMinor: number;
  currency: string;
  billingInterval: SubscriptionDocument['billingInterval'];
  intervalCount: number;
  customUnit?: 'day' | 'week' | 'month' | 'year';
  startDate: string;
  nextRenewalDate: string;
  endDate?: string;
  paymentMethodLabel?: string;
  website?: string;
  reminderDays: number[];
  notes?: string;
}

export function validateSubscriptionInput(input: SubscriptionInput): string[] {
  const errors: string[] = [];
  if (!input.name.trim()) errors.push('Enter a subscription name');
  if (!input.provider.trim()) errors.push('Enter a provider');
  if (!input.categoryId.trim()) errors.push('Select a category');
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) errors.push('Amount must be a positive whole minor-unit value');
  if (!/^[A-Z]{3}$/.test(input.currency)) errors.push('Currency must be a three-letter ISO code');
  if (!Number.isSafeInteger(input.intervalCount) || input.intervalCount < 1) errors.push('Interval count must be at least 1');
  if (!isValidDateOnly(input.startDate)) errors.push('Enter a valid start date');
  if (!isValidDateOnly(input.nextRenewalDate)) errors.push('Enter a valid renewal date');
  if (input.nextRenewalDate < input.startDate) errors.push('Next renewal cannot be before the start date');
  if (input.endDate && !isValidDateOnly(input.endDate)) errors.push('Enter a valid end date');
  if (input.endDate && input.endDate < input.startDate) errors.push('End date cannot be before the start date');
  if (input.billingInterval === 'custom' && !input.customUnit) errors.push('Select a custom interval unit');
  if (input.website && !/^https?:\/\/\S+$/i.test(input.website.trim())) errors.push('Website must start with http:// or https://');
  if (input.reminderDays.some(day => !Number.isInteger(day) || day < 0)) errors.push('Reminder days must be non-negative whole numbers');
  return errors;
}

function parseDateOnly(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatDateOnly(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, '0')}-${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}`;
}

function clampDay(year: number, monthIndex: number, day: number): string {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return formatDateOnly(new Date(Date.UTC(year, monthIndex, Math.min(day, lastDay))));
}

export function addSubscriptionInterval(date: string, subscription: Pick<SubscriptionDocument, 'billingInterval' | 'intervalCount' | 'customUnit' | 'dayOfMonth'>): string {
  const current = parseDateOnly(date);
  const count = subscription.intervalCount;

  if (subscription.billingInterval === 'weekly') {
    const next = new Date(current);
    next.setUTCDate(next.getUTCDate() + (7 * count));
    return formatDateOnly(next);
  }

  if (subscription.billingInterval === 'monthly') {
    const day = subscription.dayOfMonth ?? current.getUTCDate();
    const totalMonths = current.getUTCMonth() + count;
    return clampDay(current.getUTCFullYear() + Math.floor(totalMonths / 12), ((totalMonths % 12) + 12) % 12, day);
  }

  if (subscription.billingInterval === 'quarterly') {
    return addSubscriptionInterval(date, { ...subscription, billingInterval: 'monthly', intervalCount: 3 * count });
  }

  if (subscription.billingInterval === 'yearly') {
    return clampDay(current.getUTCFullYear() + count, current.getUTCMonth(), current.getUTCDate());
  }

  if (subscription.billingInterval === 'custom') {
    if (subscription.customUnit === 'day') {
      const next = new Date(current);
      next.setUTCDate(next.getUTCDate() + count);
      return formatDateOnly(next);
    }
    if (subscription.customUnit === 'week') {
      const next = new Date(current);
      next.setUTCDate(next.getUTCDate() + (7 * count));
      return formatDateOnly(next);
    }
    if (subscription.customUnit === 'year') {
      return clampDay(current.getUTCFullYear() + count, current.getUTCMonth(), current.getUTCDate());
    }
    const day = subscription.dayOfMonth ?? current.getUTCDate();
    const totalMonths = current.getUTCMonth() + count;
    return clampDay(current.getUTCFullYear() + Math.floor(totalMonths / 12), ((totalMonths % 12) + 12) % 12, day);
  }

  return date;
}

function roundDivide(numerator: number | bigint, denominator: number | bigint): number {
  const numeratorBig = typeof numerator === 'bigint' ? numerator : BigInt(numerator);
  const denominatorBig = typeof denominator === 'bigint' ? denominator : BigInt(denominator);
  if (denominatorBig <= 0n) throw new Error('Invalid normalized cost arithmetic');
  const quotient = numeratorBig / denominatorBig;
  const remainder = numeratorBig % denominatorBig;
  const rounded = remainder * 2n >= denominatorBig ? quotient + 1n : quotient;
  if (rounded > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Normalized cost exceeds the safe integer range');
  return Number(rounded);
}

export function getMonthlyEquivalentMinor(subscription: Pick<SubscriptionDocument, 'amountMinor' | 'billingInterval' | 'intervalCount' | 'customUnit'>): number {
  if (subscription.billingInterval === 'weekly') return roundDivide(BigInt(subscription.amountMinor) * 52n, 12n * BigInt(subscription.intervalCount));
  if (subscription.billingInterval === 'monthly') return roundDivide(subscription.amountMinor, subscription.intervalCount);
  if (subscription.billingInterval === 'quarterly') return roundDivide(subscription.amountMinor, 3 * subscription.intervalCount);
  if (subscription.billingInterval === 'yearly') return roundDivide(subscription.amountMinor, 12 * subscription.intervalCount);
  if (subscription.customUnit === 'day') return roundDivide(BigInt(subscription.amountMinor) * 365n, 12n * BigInt(subscription.intervalCount));
  if (subscription.customUnit === 'week') return roundDivide(BigInt(subscription.amountMinor) * 52n, 12n * BigInt(subscription.intervalCount));
  if (subscription.customUnit === 'year') return roundDivide(subscription.amountMinor, 12 * subscription.intervalCount);
  if (subscription.customUnit === 'month') return roundDivide(subscription.amountMinor, subscription.intervalCount);
  return 0;
}

export function getAnnualizedCostMinor(subscription: Pick<SubscriptionDocument, 'amountMinor' | 'billingInterval' | 'intervalCount' | 'customUnit'>): number {
  return getMonthlyEquivalentMinor(subscription) * 12;
}

export function getUpcomingRenewals(subscriptions: SubscriptionDocument[], asOfDate: string, horizonDays: number): SubscriptionDocument[] {
  if (!isValidDateOnly(asOfDate) || !Number.isInteger(horizonDays) || horizonDays < 0) return [];
  const end = parseDateOnly(asOfDate);
  end.setUTCDate(end.getUTCDate() + horizonDays);
  const endDate = formatDateOnly(end);
  return subscriptions
    .filter(subscription => subscription.status === 'active')
    .filter(subscription => subscription.nextRenewalDate >= asOfDate && subscription.nextRenewalDate <= endDate)
    .filter(subscription => !subscription.endDate || subscription.nextRenewalDate <= subscription.endDate)
    .sort((left, right) => left.nextRenewalDate.localeCompare(right.nextRenewalDate) || left.name.localeCompare(right.name));
}

export function subscriptionPaymentOccurrenceKey(subscriptionId: string, billingPeriodDate: string): string {
  return `subscription:${subscriptionId}:${billingPeriodDate}`;
}

export function createSubscriptionPaymentTransaction(
  subscription: SubscriptionDocument,
  paymentDate: string,
  billingPeriodDate: string,
): TransactionDocument {
  const now = new Date().toISOString();
  return {
    id: `subscription-tx:${subscription.id}:${billingPeriodDate}`,
    type: 'expense',
    amountMinor: subscription.amountMinor,
    currency: subscription.currency,
    date: paymentDate,
    categoryId: subscription.categoryId,
    title: `${subscription.name} ödemesi`,
    description: subscription.provider ? `${subscription.provider} abonelik ödemesi` : 'Abonelik ödemesi',
    source: 'subscription',
    subscriptionId: subscription.id,
    occurrenceKey: subscriptionPaymentOccurrenceKey(subscription.id, billingPeriodDate),
    createdAt: now,
    updatedAt: now,
  };
}
