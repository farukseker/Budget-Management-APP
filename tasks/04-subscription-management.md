# Task 04 - Subscription Management

## Status
Pending

## Objective
Implement a dedicated subscription module that tracks service details, billing cycles, renewals, expected payments, and subscription cost analysis.

## Dependencies
Tasks 01 and 02.

## Requirements

### Subscription records
- [ ] Create, view, edit, pause, resume, cancel, and archive subscriptions.
- [ ] Store service name, provider, category, amount, currency, billing interval, and interval count.
- [ ] Store start date, last payment date, next renewal date, and optional end date.
- [ ] Store optional website, non-sensitive payment method label, notes, and reminder preferences.
- [ ] Never store card numbers, CVV, account passwords, or payment credentials.
- [ ] Preserve subscription history after cancellation.

### Renewal and payment handling
- [ ] Display upcoming renewals in date order.
- [ ] Allow the user to record a payment manually.
- [ ] When recording payment, create one linked actual expense transaction.
- [ ] Update last payment and next renewal dates.
- [ ] Prevent duplicate payment transactions with a stable key based on subscription and billing period.
- [ ] Do not treat an expected renewal as a completed expense.
- [ ] Define how cancellation effective dates and pauses affect upcoming forecasts.

### Cost analysis
- [ ] Calculate monthly equivalent cost for weekly, monthly, quarterly, and yearly billing.
- [ ] Calculate annualized subscription cost.
- [ ] Show upcoming payment totals for 7, 30, and 90 days.
- [ ] Keep actual cash flow separate from normalized monthly cost.
- [ ] Do not sum different currencies without an explicit exchange-rate source. No online exchange service is in scope.

### User interface
- [ ] Subscription list with active, paused, and cancelled filters.
- [ ] Subscription detail view with payment and renewal history.
- [ ] Add/edit form with billing interval and date validation.
- [ ] Upcoming renewals view/calendar.
- [ ] Cost summary clearly labeling actual amounts versus normalized estimates.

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
- [ ] Monthly subscription
- [ ] Annual subscription
- [ ] Quarterly subscription
- [ ] Month-end renewal dates
- [ ] Pause/resume/cancel
- [ ] Manual payment recording
- [ ] Duplicate payment prevention
- [ ] Monthly equivalent and annualized cost calculations
- [ ] Multi-currency display without invalid aggregation

## Implementation Notes

## Files Changed

## Completion Summary
