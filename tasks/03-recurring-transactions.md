# Task 03 - Recurring Income and Expense Engine

## Status
Completed

## Objective
Allow users to define repeating income and expense schedules and safely process occurrences.

## Dependencies
Tasks 01 and 02.

## Requirements
- [x] Create, edit, pause, resume, and end recurring rules.
- [x] Support weekly, monthly, and yearly schedules; add custom intervals only if fully specified.
- [x] Store start date, next due date, optional end date, amount, currency, category, and handling mode.
- [x] Support `prompt` mode by default.
- [x] Support opt-in `automatic` transaction creation.
- [x] Process missed occurrences when the app returns to the foreground.
- [x] Use deterministic occurrence keys to prevent duplicate transactions.
- [x] Define month-end behavior for day 29, 30, and 31.
- [x] Define leap-day behavior.
- [x] Provide a due-items review interface.
- [x] Allow the user to skip, confirm, or edit a due occurrence.

## Acceptance Criteria
- Reopening the app repeatedly never creates duplicate transactions.
- Prompt mode does not create a transaction until confirmed.
- Automatic mode is explicit and documented.
- Paused/ended rules do not create future transactions.
- Missed occurrences are handled according to documented policy.
- Date edge cases are covered by tests.

## Testing
- [x] Monthly, weekly, yearly schedules
- [x] 28/29/30/31 day month behavior
- [x] Leap-year behavior
- [x] App restart and repeated processing
- [x] Pause, resume, end, and skip
- [x] Duplicate occurrence prevention

## Implementation Notes

- Monthly schedules keep the original day-of-month anchor and clamp to the target month's last day.
- Yearly leap-day schedules clamp to February 28 outside leap years.
- Missed occurrences are collected from `nextDueDate` through the local foreground date.
- Prompt mode does not create actual transactions unless the user confirms or edits a due item.
- Automatic mode is explicit in the rule dialog and creates each missed occurrence once.
- Foreground processing uses document visibility changes and app mount.

## Files Changed

- `src/data/recurring.ts`
- `src/data/repositories.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `docs/DATABASE.md`
- `tasks/03-recurring-transactions.md`
- `tasks/TASKS.md`

## Completion Summary

- Implemented recurring rule CRUD with active, paused, and ended states; weekly, monthly, and yearly schedules; prompt and opt-in automatic handling; foreground missed-occurrence processing; due-item review; skip/confirm/edit actions; stable occurrence keys; month-end clamp behavior; and leap-day handling.
- Important implementation files are the recurring domain module, recurring repository methods, and the recurring UI sections/dialogs.
- Tests and commands run:
  - `bun run test` - passed: 15 tests after the final recurring test additions.
  - `bun run build` - passed.
- Test/build results were rerun after the final test additions.
