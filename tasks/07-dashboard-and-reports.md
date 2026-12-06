# Task 07 - Dashboard and Reports

## Status
Completed

## Objective
Provide a clear overview of current financial position, monthly cash flow, recurring commitments, and subscription costs.

## Dependencies
Tasks 02, 03, 04, and 06.

## Requirements
- [x] Show selected month's actual income, expenses, and net cash flow.
- [x] Show recent transactions.
- [x] Show upcoming recurring items and subscription renewals.
- [x] Show active subscription count and normalized monthly subscription cost.
- [x] Clearly distinguish normalized subscription cost from actual paid expenses.
- [x] Show category spending and budget progress.
- [x] Provide monthly and yearly summaries.
- [x] Support date range selection.
- [x] Display currency labels and avoid cross-currency aggregation.
- [x] Provide useful empty states for new users.
- [x] Ensure summaries are derived from source documents and remain consistent after edits.

## Acceptance Criteria
- Dashboard values reconcile with transaction and budget records.
- Subscription projections are not represented as completed payments.
- Date filters and monthly/yearly summaries are correct.
- Empty and multi-currency states are understandable.
- UI is usable on supported mobile screen sizes.

## Testing
- [x] Monthly summary calculations
- [x] Yearly summary calculations
- [x] Category aggregation
- [x] Upcoming payment aggregation
- [x] Dashboard consistency after transaction changes
- [ ] Responsive layout smoke tests

## Implementation Notes
- Dashboard report values are derived in `src/data/reports.ts` from current transaction documents.
- Cash flow and category spending are separated by ISO currency code; the app does not invent exchange rates.
- Subscription renewals and recurring items are forecasts and remain separate from actual transaction totals.
- Monthly budget progress uses actual expense transactions through the existing budget usage calculation.
- Monthly, yearly, and custom date-range controls update the report from the same source data.

## Files Changed
- `src/data/reports.ts`
- `src/components/expense-tracker/DashboardReportsSection.vue`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `docs/ARCHITECTURE.md`
- `tasks/07-dashboard-and-reports.md`
- `tasks/TASKS.md`

## Completion Summary
Implemented the dashboard and reports task with currency-separated monthly, yearly, and custom-range cash flow summaries, category spending, recent transactions, upcoming recurring/subscription commitments, active subscription counts, normalized monthly cost, and selected-month budget progress. Projections are explicitly labeled and excluded from actual income, expense, and net totals.

Important files changed:
- `src/data/reports.ts` - derived cash-flow, category, yearly-range, and report helpers.
- `src/components/expense-tracker/DashboardReportsSection.vue` - responsive dashboard/report UI and period controls.
- `src/components/ExpenseTracker.vue` - report navigation and integration with repository-backed data.
- `src/data/database.test.ts` - monthly, yearly, category, currency, edit, and deletion-consistency coverage.

Tests and commands run:
- `bun run test` - passed: 1 test file, 30 tests.
- `bun run build` - passed: Astro production build completed. Existing chunk-size warning remains.
- Browser smoke check: desktop report view rendered successfully in the shared preview.

Known limitations:
- No exchange-rate conversion; multiple currencies are always displayed separately.
- The report budget progress card shows the selected/monthly period or the current month for yearly/range views.
- Native mobile and physical-device responsiveness were not exercised in this environment.

Follow-up work:
- Task 09 should perform explicit responsive viewport and accessibility smoke tests.
