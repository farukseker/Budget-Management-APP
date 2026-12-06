import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { createSubscriptionRepository, getOrCreateSettings, updateSettings } from './repositories';
import { getExpectedNotificationSchedules, reconcileNotificationSchedules, type NotificationScheduleSpec } from './notifications';

export type NotificationPermissionState = 'unknown' | 'prompt' | 'granted' | 'denied';

export async function checkNotificationPermission(): Promise<NotificationPermissionState> {
  if (!Capacitor.isNativePlatform()) return 'unknown';
  try {
    const result = await LocalNotifications.checkPermissions();
    if (result.display === 'granted') return 'granted';
    if (result.display === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unknown';
  }
}

export async function explainAndRequestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!Capacitor.isNativePlatform()) return 'unknown';
  const result = await LocalNotifications.requestPermissions();
  const state: NotificationPermissionState = result.display === 'granted'
    ? 'granted'
    : result.display === 'denied'
      ? 'denied'
      : 'prompt';
  await updateSettings({ notificationPermissionState: state });
  if (state === 'granted') await reconcileNativeNotifications();
  return state;
}

export async function reconcileNativeNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const permissionState = await checkNotificationPermission();
  await updateSettings({ notificationPermissionState: permissionState });
  if (permissionState !== 'granted') {
    const pending = await LocalNotifications.getPending();
    const appIds = pending.notifications
      .filter(notification => notification.extra?.appNotification === true)
      .map(notification => notification.id);
    if (appIds.length) {
      await LocalNotifications.cancel({ notifications: appIds.map(id => ({ id })) });
    }
    return;
  }
  const settings = await getOrCreateSettings();
  const subscriptions = await createSubscriptionRepository().list();
  const expected = getExpectedNotificationSchedules(settings, subscriptions, new Date());

  await reconcileNotificationSchedules({
    getPendingIds: async () => {
      const pending = await LocalNotifications.getPending();
      return pending.notifications
        .filter(notification => notification.extra?.appNotification === true)
        .map(notification => notification.id);
    },
    schedule: async (notifications: NotificationScheduleSpec[]) => {
      await LocalNotifications.schedule({
        notifications: notifications.map(notification => ({
          id: notification.id,
          title: notification.title,
          body: notification.body,
          schedule: { at: new Date(notification.scheduledAtIso) },
          channelId: 'financial-reminders',
          extra: { appNotification: true },
        })),
      });
    },
    cancel: async (ids: number[]) => {
      if (ids.length) await LocalNotifications.cancel({ notifications: ids.map(id => ({ id })) });
    },
  }, expected);

}

export async function registerNotificationLifecycleReconciliation(): Promise<() => void> {
  await reconcileNativeNotifications();
  const appStateListener = await App.addListener('appStateChange', async state => {
    if (state.isActive) await reconcileNativeNotifications();
  });
  return () => appStateListener.remove();
}
