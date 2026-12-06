import type { SettingsDocument, SubscriptionDocument } from './types';

export interface NotificationScheduleSpec {
  id: number;
  title: string;
  body: string;
  scheduledAtIso: string;
}

export interface NotificationReconciliationAdapter {
  getPendingIds: () => Promise<number[]>;
  schedule: (notifications: NotificationScheduleSpec[]) => Promise<void>;
  cancel: (ids: number[]) => Promise<void>;
}

export function isValidTimeOnly(value: string): boolean {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return false;
  return true;
}

export function parseDateOnly(value: string): Date | null {
  if (!/^(\d{4})-(\d{2})-(\d{2})$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function formatDateOnly(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, '0')}-${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}`;
}

export function clampMonthDay(year: number, monthIndex: number, dayOfMonth: number): string {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return formatDateOnly(new Date(Date.UTC(year, monthIndex, Math.min(dayOfMonth, lastDay))));
}

export function hashNotificationKey(key: string): number {
  let hash = 2166136261;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 1_000_000_000 + (hash >>> 0) % 1_000_000_000;
}

export function monthlyReviewNotificationId(): number {
  return 900_000_001;
}

export function subscriptionReminderNotificationId(subscriptionId: string, renewalDate: string, offsetDays: number): number {
  return hashNotificationKey(`subscription:${subscriptionId}:${renewalDate}:${offsetDays}`);
}

export function getNextMonthlyReviewDate(settings: Pick<SettingsDocument, 'monthlyReminderDay' | 'monthlyReminderTime'>, now: Date): Date | null {
  if (!Number.isInteger(settings.monthlyReminderDay) || settings.monthlyReminderDay < 1 || settings.monthlyReminderDay > 31) return null;
  if (!isValidTimeOnly(settings.monthlyReminderTime)) return null;

  const [hours, minutes] = settings.monthlyReminderTime.split(':').map(Number);
  let year = now.getFullYear();
  let month = now.getMonth();
  const dateOnly = clampMonthDay(year, month, settings.monthlyReminderDay);
  let scheduled = new Date(dateOnly + 'T00:00:00');
  scheduled.setHours(hours, minutes, 0, 0);
  if (scheduled.getTime() <= now.getTime()) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    scheduled = new Date(clampMonthDay(year, month, settings.monthlyReminderDay) + 'T00:00:00');
    scheduled.setHours(hours, minutes, 0, 0);
  }
  return scheduled;
}

export function getSubscriptionReminderDates(subscription: SubscriptionDocument, now: Date): NotificationScheduleSpec[] {
  const renewal = parseDateOnly(subscription.nextRenewalDate);
  if (!renewal || subscription.status !== 'active' || subscription.reminderDays.length === 0) return [];
  if (subscription.endDate && subscription.nextRenewalDate > subscription.endDate) return [];

  const uniqueOffsets = Array.from(new Set(subscription.reminderDays)).sort((left, right) => right - left);
  return uniqueOffsets.map(offset => {
    const scheduledAt = new Date(
      renewal.getUTCFullYear(),
      renewal.getUTCMonth(),
      renewal.getUTCDate() - offset,
      9,
      0,
      0,
      0,
    );
    if (scheduledAt.getTime() <= now.getTime()) return null;
    return {
      id: subscriptionReminderNotificationId(subscription.id, subscription.nextRenewalDate, offset),
      title: 'Abonelik yenileme hatırlatması',
      body: `${subscription.name}${offset === 0 ? ' bugün yenileniyor.' : ` ${offset} gün içinde yenileniyor.`}`,
      scheduledAtIso: scheduledAt.toISOString(),
    };
  }).filter((item): item is NotificationScheduleSpec => item !== null);
}

export function getExpectedNotificationSchedules(
  settings: SettingsDocument,
  subscriptions: SubscriptionDocument[],
  now: Date,
): NotificationScheduleSpec[] {
  const schedules: NotificationScheduleSpec[] = [];
  if (settings.monthlyReminderEnabled) {
    const scheduled = getNextMonthlyReviewDate(settings, now);
    if (scheduled) {
      schedules.push({
        id: monthlyReviewNotificationId(),
        title: 'Aylık finans özeti',
        body: 'Bu ayın gelir, gider ve aboneliklerini gözden geçirin.',
        scheduledAtIso: scheduled.toISOString(),
      });
    }
  }
  for (const subscription of subscriptions) {
    schedules.push(...getSubscriptionReminderDates(subscription, now));
  }
  return Array.from(new Map(schedules.map(schedule => [schedule.id, schedule])).values());
}

export async function reconcileNotificationSchedules(
  adapter: NotificationReconciliationAdapter,
  expected: NotificationScheduleSpec[],
): Promise<{ scheduled: number; cancelled: number }> {
  const expectedById = new Map(expected.map(schedule => [schedule.id, schedule]));
  const pendingIds = await adapter.getPendingIds();
  const staleIds = pendingIds.filter(id => !expectedById.has(id));
  const missingSchedules = expected.filter(schedule => !pendingIds.includes(schedule.id));
  if (staleIds.length) await adapter.cancel(staleIds);
  if (missingSchedules.length) await adapter.schedule(missingSchedules);
  return { scheduled: missingSchedules.length, cancelled: staleIds.length };
}
