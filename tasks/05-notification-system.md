# Task 05 - Local Notification System

## Status
Pending

## Objective
Schedule and manage local device notifications for monthly financial reviews, recurring due items, and subscription renewals.

## Dependencies
Tasks 00, 03, and 04.

## Requirements
- [ ] Integrate `@capacitor/local-notifications` using a verified compatible version.
- [ ] Explain notification purpose before requesting permission.
- [ ] Request permission contextually and handle denial.
- [ ] Add configurable monthly review reminder (day of month and local time).
- [ ] Add per-subscription reminders, such as 7, 3, 1, and 0 days before renewal.
- [ ] Allow reminders to be enabled/disabled per subscription.
- [ ] Update schedules when dates, preferences, or subscription status change.
- [ ] Cancel obsolete reminders after cancellation or deletion.
- [ ] Use stable notification identifiers and prevent duplicates.
- [ ] Reconcile expected notifications with currently scheduled notifications on app launch/foreground.
- [ ] Handle invalid dates and month-end behavior.
- [ ] Document Android notification and exact-alarm permission limitations.
- [ ] Document iOS permission and scheduling behavior.
- [ ] Do not rely on app JavaScript running while the app is closed.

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
- [ ] Permission granted
- [ ] Permission denied
- [ ] Monthly reminder scheduling
- [ ] Subscription reminder offsets
- [ ] Update and cancellation
- [ ] Duplicate schedule prevention
- [ ] Android device/emulator test
- [ ] iOS test if target environment is available

## Implementation Notes

## Files Changed

## Completion Summary
