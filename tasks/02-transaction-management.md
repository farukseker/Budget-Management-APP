# Task 02 - Categories and Transaction Management

## Status
Completed

## Objective
Implement actual income and expense records, category management, and transaction history.

## Dependencies
Task 01.

## Requirements
- [x] Implement income and expense transaction documents.
- [x] Store money as integer minor units and explicit currency codes.
- [x] Implement category creation, editing, and safe deletion.
- [x] Add transaction create, edit, view, and delete flows.
- [x] Support transaction date, title, description, category, and type.
- [x] Support filtering by date range, type, and category.
- [x] Show transaction history ordered by date.
- [x] Validate positive amounts and required fields.
- [x] Define behavior when a referenced category is deleted.
- [x] Keep actual transactions separate from forecasts and recurring templates.

## Acceptance Criteria
- User can record income and expenses offline.
- Transactions persist after app restart.
- Monetary calculations do not use floating-point arithmetic.
- Filters return correct results.
- Editing a transaction does not mutate a recurring rule or subscription definition.
- Tests cover validation, CRUD, filtering, and date boundaries.

## Testing
- [x] Income and expense creation
- [x] Invalid amount and missing-field validation
- [x] Category assignment and deletion behavior
- [x] Filtering and sorting
- [x] Currency-safe calculations

## Implementation Notes

- Added category repository operations, default-category seeding, and explicit reassignment for referenced category deletion.
- Added transaction validation and inclusive date/type/category filtering with descending date and creation-time sorting.
- Replaced the basic expense UI with transaction and category dialogs using the existing RxDB repository boundary.

## Files Changed

- `src/data/repositories.ts`
- `src/data/money.ts`
- `src/data/transactions.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `docs/DATABASE.md`

## Completion Summary

- Implemented persisted income and expense CRUD, category CRUD and safe deletion/reassignment, date/type/category filters, and a transaction history ordered by date.
- Money entry and display use integer minor units; decimal parsing and minor-unit conversion avoid floating-point money calculations.
- Tests and commands run:
  - `bun run test` - passed: 9 tests.
  - `bun run build` - passed.
- Known limitations:
  - Native Android/iOS persistence and dialog behavior still require device validation.
  - Category-to-transaction type compatibility is enforced by the UI options, but no separate schema constraint prevents mismatched category types.
