# Local Notifications

The app uses `@capacitor/local-notifications` 9.0.0 with the Capacitor 9 app plugin. Notification scheduling is local-only and does not use a backend or remote push service.

## Permission flow

The notification settings dialog explains that reminders are for monthly financial reviews and subscription renewals before the permission request. Permission is requested only from that contextual button. A denial or OS prompt failure leaves the app usable and cached settings remain informational only.

## Monthly reminders

The monthly reminder preference stores the day of month and local time. The day is clamped to the last day in months that are too short. The next monthly schedule is reconciled whenever the app launches or returns to the foreground.

## Subscription reminders

Each active subscription uses its configured non-negative reminder offsets. The default UI example is 7, 3, and 1 days, and zero is supported for renewal day. Scheduling is excluded for paused, cancelled, archived, expired, deleted, or end-date-exceeded subscriptions. Stable notification IDs are derived from the subscription ID, renewal date, and offset.

## Reconciliation

On launch and foreground transitions, the app compares expected schedules with pending app-owned notifications. Obsolete notifications are cancelled and missing notifications are scheduled. Changing renewal dates or preferences creates new stable schedule identities and stale notifications are cancelled.

The app does not create financial transactions for notifications. Subscriptions remain definitions and actual payments are only created through the existing manual payment flow.

## Android

The Android project has the notification plugin's manifest permissions. Android 13+ requires notification permission, while OS battery optimization, notification-channel settings, Doze, manufacturer restrictions, and exact-alarm policy can delay or suppress delivery. The plugin declares `SCHEDULE_EXACT_ALARM`; exact timing is not guaranteed when the user or OS restricts exact alarms. Android native behavior was not verified on an emulator or physical device in this environment.

## iOS

An iOS project is not present in this repository. iOS delivery requires user notification permission and remains subject to Focus, device state, OS scheduling policies, and the app not being guaranteed to run in the background. iOS behavior is therefore unverified.
