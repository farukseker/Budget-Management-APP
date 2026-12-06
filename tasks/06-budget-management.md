# Task 06 - Monthly Budget Management

## Status
Completed

## Objective
Allow users to define category-based monthly spending limits and compare them with actual expenses.

## Dependencies
Tasks 01 and 02.

## Requirements
- [x] Create, edit, and delete monthly category budgets.
- [x] Store budget period, category, amount, and currency.
- [x] Calculate usage from actual expense transactions only.
- [x] Display spent amount, remaining amount, and percentage used.
- [x] Support categories without a budget.
- [x] Define behavior when a transaction is edited or deleted.
- [x] Keep subscription normalized monthly cost separate from actual payment expenses.
- [x] Treat budget rollover as out of scope unless explicitly approved; do not silently implement it.

## Acceptance Criteria
- Budget totals match actual expense transactions in the selected month.
- Income is not counted as spending.
- Annual subscription normalized cost is not incorrectly counted as a monthly cash expense.
- Multiple currencies are not combined without conversion.
- Tests cover category totals, month boundaries, edits, and deletions.

## Testing
- [x] Budget creation and editing
- [x] Actual expense aggregation
- [x] Transaction edit/delete recalculation
- [x] Month/year boundary
- [x] Currency separation

## Implementation Notes
- Editing or deleting a transaction is reflected immediately because budget usage is derived on read from the current transaction list.
- Only expense transactions in the selected month, category, and currency contribute to usage.
- Subscription normalized monthly equivalents remain analytical-only; an actual subscription payment is counted because it is a real expense transaction.
- Rollover is not implemented or stored.
- A budget is unique by category, year, month, and currency.

## Files Changed
- `src/data/budgets.ts`
- `src/data/repositories.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`

## Completion Summary
Implemented monthly category budget CRUD, period selection, currency-separated aggregation, remaining/over-budget/percentage display, category-without-budget cards, and transaction edit/delete recalculation.

Important files changed:
- `src/data/budgets.ts` - budget usage and validation logic.
- `src/data/repositories.ts` - budget repository and category reassignment for budgets.
- `src/components/ExpenseTracker.vue` - budget UI and dialogs.
- `src/data/database.test.ts` - budget and recalculation coverage.

Tests and commands run:
- `bun run test` - passed: 1 test file, 28 tests.
- `bun run build` - passed: Astro production build completed.

Known limitations:
- No exchange-rate conversion; different currencies remain separate.
- Rollover is out of scope.

Follow-up work:
- Task 07 may consume the budget usage layer for dashboard/report views.
