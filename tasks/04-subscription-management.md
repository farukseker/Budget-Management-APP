# Task 04 - Subscription Management

## Status
Completed

## Objective
Implement a dedicated subscription module that tracks service details, billing cycles, renewals, expected payments, and subscription cost analysis.

## Dependencies
Tasks 01 and 02.

## Requirements

### Subscription records
- [x] Create, view, edit, pause, resume, cancel, and archive subscriptions.
- [x] Store service name, provider, category, amount, currency, billing interval, and interval count.
- [x] Store start date, last payment date, next renewal date, and optional end date.
- [x] Store optional website, non-sensitive payment method label, notes, and reminder preferences.
- [x] Never store card numbers, CVV, account passwords, or payment credentials.
- [x] Preserve subscription history after cancellation.

### Renewal and payment handling
- [x] Display upcoming renewals in date order.
- [x] Allow the user to record a payment manually.
- [x] When recording payment, create one linked actual expense transaction.
- [x] Update last payment and next renewal dates.
- [x] Prevent duplicate payment transactions with a stable key based on subscription and billing period.
- [x] Do not treat an expected renewal as a completed expense.
- [x] Define how cancellation effective dates and pauses affect upcoming forecasts.

### Cost analysis
- [x] Calculate monthly equivalent cost for weekly, monthly, quarterly, and yearly billing.
- [x] Calculate annualized subscription cost.
- [x] Show upcoming payment totals for 7, 30, and 90 days.
- [x] Keep actual cash flow separate from normalized monthly cost.
- [x] Do not sum different currencies without an explicit exchange-rate source. No online exchange service is in scope.

### User interface
- [x] Subscription list with active, paused, and cancelled filters.
- [x] Subscription detail view with payment and renewal history.
- [x] Add/edit form with billing interval and date validation.
- [x] Upcoming renewals view/calendar.
- [x] Cost summary clearly labeling actual amounts versus normalized estimates.

## Acceptance Criteria
- Annual subscription payment appears as its full actual expense in the month paid.
- Annual subscription monthly equivalent is shown only as an analytical estimate.
- Cancelled subscriptions are excluded from future renewal forecasts after cancellation.
- Paused subscriptions do not generate upcoming payment forecasts while paused.
- Payment recording creates exactly one linked transaction.
- Repeated payment action cannot create duplicates.
- Renewal calculations handle month ends and leap years.
- All data works offline and persists locally.

## Testing
- [x] Monthly subscription
- [x] Annual subscription
- [x] Quarterly subscription
- [x] Month-end renewal dates
- [x] Pause/resume/cancel
- [x] Manual payment recording
- [x] Duplicate payment prevention
- [x] Monthly equivalent and annualized cost calculations
- [x] Multi-currency display without invalid aggregation

## Implementation Notes

- Monthly and custom-month renewals retain the original day-of-month anchor and clamp to shorter target months.
- Yearly renewals clamp February 29 to February 28 outside leap years.
- Paused subscriptions are excluded from forecasts; cancellation and archive states stop future active renewals.
- Manual payment actions create one `source: 'subscription'` expense transaction with a stable subscription/billing-period occurrence key.
- Monthly equivalents and annualized costs are estimates and remain separate from actual transaction cash flow.
- Multiple currencies are shown separately with no exchange-rate conversion.

## Files Changed

- `src/data/subscriptions.ts`
- `src/data/repositories.ts`
- `src/data/types.ts`
- `src/data/schemas.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `docs/DATABASE.md`
- `tasks/04-subscription-management.md`
- `tasks/TASKS.md`

## Completion Summary

- Implemented subscription CRUD and lifecycle management, date-safe renewal calculations, manual payment recording with duplicate prevention, upcoming renewal views, 7/30/90-day forecast totals, and normalized monthly/annual cost estimates.
- Important implementation files are `src/data/subscriptions.ts`, subscription repository methods, and the subscription UI in `src/components/ExpenseTracker.vue`.
- Tests and commands run:
  - `bun run test` - passed: 20 tests.
  - `bun run build` - passed.
- Known limitations: native notification scheduling remains for Task 05. Different currencies are displayed separately because no exchange-rate source is in scope.
