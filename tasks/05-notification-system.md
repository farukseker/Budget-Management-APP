# Task 05 - Local Notification System

## Status
Completed

## Objective
Schedule and manage local device notifications for monthly financial reviews, recurring due items, and subscription renewals.

## Dependencies
Tasks 00, 03, and 04.

## Requirements
- [x] Integrate `@capacitor/local-notifications` using a verified compatible version.
- [x] Explain notification purpose before requesting permission.
- [x] Request permission contextually and handle denial.
- [x] Add configurable monthly review reminder (day of month and local time).
- [x] Add per-subscription reminders, such as 7, 3, 1, and 0 days before renewal.
- [x] Allow reminders to be enabled/disabled per subscription.
- [x] Update schedules when dates, preferences, or subscription status change.
- [x] Cancel obsolete reminders after cancellation or deletion.
- [x] Use stable notification identifiers and prevent duplicates.
- [x] Reconcile expected notifications with currently scheduled notifications on app launch/foreground.
- [x] Handle invalid dates and month-end behavior.
- [x] Document Android notification and exact-alarm permission limitations.
- [x] Document iOS permission and scheduling behavior.
- [x] Do not rely on app JavaScript running while the app is closed.

## Acceptance Criteria
- Scheduled local notifications are delivered by the OS when permissions and OS policies allow.
- Monthly reminder can be configured and cancelled.
- Subscription reminders are scheduled at the configured offsets.
- Changing a renewal date updates the corresponding schedules.
- Cancelled subscriptions have no future renewal reminders.
- Permission denial does not break the app.
- Tests cover schedule calculation and reconciliation logic.
- Native behavior is verified on available Android/iOS targets or clearly documented as unverified.

## Testing
- [ ] Permission granted - unverified; implementation follows native permission API
- [ ] Permission denied - unverified; pure/native guard implemented
- [x] Monthly reminder scheduling
- [x] Subscription reminder offsets
- [x] Update and cancellation
- [x] Duplicate schedule prevention
- [ ] Android device/emulator test - unverified in this environment
- [ ] iOS test if target environment is available - iOS project unavailable

## Implementation Notes

- Added `@capacitor/local-notifications` 9.0.0 and `@capacitor/app` 9.0.2.
- Subscription reminder offsets are stored in the existing subscription document.
- Native scheduling is reconciled on app start and foreground/app-state transitions.
- Monthly schedules use the next local configured day/time; month-end dates clamp.
- Android/iOS OS restrictions may affect exact delivery.

## Files Changed

- `package.json`
- `bun.lock`
- `src/data/notifications.ts`
- `src/data/nativeNotifications.ts`
- `src/data/repositories.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `android/app/capacitor.build.gradle`
- `android/capacitor.settings.gradle`
- `docs/NOTIFICATIONS.md`
- `tasks/05-notification-system.md`
- `tasks/TASKS.md`

## Completion Summary

- Implemented local notification scheduling for configurable monthly reviews and per-subscription renewal offsets.
- Added contextual permission explanation/request, denied-permission cancellation guards, stable notification IDs, reconciliation, and foreground/app-state rescheduling.
- Added settings UI and subscription update/cancel/delete reconciliation triggers.
- Important implementation files are `src/data/notifications.ts`, `src/data/nativeNotifications.ts`, and the notification settings UI in `src/components/ExpenseTracker.vue`.
- Tests and commands run:
  - `bun run test` - passed: 24 tests.
  - `bun run build` - passed.
  - `bun run capacitor sync android` - passed; Android plugin manifests and native dependencies synced.
- Known limitations:
  - Native notification delivery was not executed on an Android device/emulator in this environment.
  - No iOS project or iOS target is available, so iOS behavior is documented but unverified.
  - Exact OS delivery timing remains subject to Android/iOS battery, Doze, Focus, and exact-alarm policies.
