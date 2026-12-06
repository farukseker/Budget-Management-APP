# Task 06 - Monthly Budget Management

## Status
Pending

## Objective
Allow users to define category-based monthly spending limits and compare them with actual expenses.

## Dependencies
Tasks 01 and 02.

## Requirements
- [ ] Create, edit, and delete monthly category budgets.
- [ ] Store budget period, category, amount, and currency.
- [ ] Calculate usage from actual expense transactions only.
- [ ] Display spent amount, remaining amount, and percentage used.
- [ ] Support categories without a budget.
- [ ] Define behavior when a transaction is edited or deleted.
- [ ] Keep subscription normalized monthly cost separate from actual payment expenses.
- [ ] Treat budget rollover as out of scope unless explicitly approved; do not silently implement it.

## Acceptance Criteria
- Budget totals match actual expense transactions in the selected month.
- Income is not counted as spending.
- Annual subscription normalized cost is not incorrectly counted as a monthly cash expense.
- Multiple currencies are not combined without conversion.
- Tests cover category totals, month boundaries, edits, and deletions.

## Testing
- [ ] Budget creation and editing
- [ ] Actual expense aggregation
- [ ] Transaction edit/delete recalculation
- [ ] Month/year boundary
- [ ] Currency separation

## Implementation Notes

## Files Changed

## Completion Summary
