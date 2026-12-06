# Task 03 - Recurring Income and Expense Engine

## Status
Pending

## Objective
Allow users to define repeating income and expense schedules and safely process occurrences.

## Dependencies
Tasks 01 and 02.

## Requirements
- [ ] Create, edit, pause, resume, and end recurring rules.
- [ ] Support weekly, monthly, and yearly schedules; add custom intervals only if fully specified.
- [ ] Store start date, next due date, optional end date, amount, currency, category, and handling mode.
- [ ] Support `prompt` mode by default.
- [ ] Support opt-in `automatic` transaction creation.
- [ ] Process missed occurrences when the app returns to the foreground.
- [ ] Use deterministic occurrence keys to prevent duplicate transactions.
- [ ] Define month-end behavior for day 29, 30, and 31.
- [ ] Define leap-day behavior.
- [ ] Provide a due-items review interface.
- [ ] Allow the user to skip, confirm, or edit a due occurrence.

## Acceptance Criteria
- Reopening the app repeatedly never creates duplicate transactions.
- Prompt mode does not create a transaction until confirmed.
- Automatic mode is explicit and documented.
- Paused/ended rules do not create future transactions.
- Missed occurrences are handled according to documented policy.
- Date edge cases are covered by tests.

## Testing
- [ ] Monthly, weekly, yearly schedules
- [ ] 28/29/30/31 day month behavior
- [ ] Leap-year behavior
- [ ] App restart and repeated processing
- [ ] Pause, resume, end, and skip
- [ ] Duplicate occurrence prevention

## Implementation Notes

## Files Changed

## Completion Summary
