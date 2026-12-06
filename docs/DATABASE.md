# Database and Document Model

## General conventions

- Every document has a stable `id`.
- Use ISO date strings (`YYYY-MM-DD`) for date-only concepts such as billing dates where appropriate.
- Use ISO 8601 timestamps for instants such as `createdAt` and `updatedAt`.
- Store money as integer minor units: `amountMinor`.
- Store an explicit ISO currency code, such as `TRY`, `USD`, or `EUR`.
- Do not use floating-point values for money.
- Add `schemaVersion` or use the database's schema migration mechanism.
- Include `createdAt` and `updatedAt` where useful.
- Use soft deletion only where it provides clear value; otherwise define safe deletion behavior.

## RxDB implementation

- Initial storage: RxDB 17.6.0 with `getRxStorageDexie()` over IndexedDB.
- Schema validation: `wrappedValidateAjvStorage`.
- Database name: `offline-personal-finance`.
- Persistence is local to the device and has no backend or remote replication.
- The Dexie adapter is Apache-2.0 licensed. RxDB core is Apache-2.0; premium IndexedDB/storage adapters are not used.
- The migration plugin is registered for all collection additions. Collection schemas are versioned independently.
- Transaction schema: version 1. Version 0 to 1 migrates documents by deriving `title` from the existing description and setting missing subscription/occurrence fields to empty strings.
- Indexed transaction fields: `date`, `type`, `categoryId`, `subscriptionId`, and `occurrenceKey`.
- Repositories are the only application persistence boundary. UI components must not call RxDB, IndexedDB, localStorage, or Preferences directly.
- Close the database on app lifecycle shutdown when appropriate; closing the RxDB database preserves IndexedDB data.

## Collections

### transactions

Represents actual income or expense events.

Suggested fields:
- `id`
- `type`: `income | expense`
- `amountMinor`: positive integer
- `currency`
- `date`: date-only value for the transaction's accounting date
- `categoryId`
- `title`
- `description`
- `source`: `manual | recurring | subscription`
- `recurringRuleId`: optional
- `subscriptionId`: optional
- `occurrenceKey`: optional unique idempotency key
- `createdAt`
- `updatedAt`

Rules:
- Amount is stored as a positive integer; `type` determines direction.
- A transaction is an actual recorded event, not a forecast.
- Editing/deleting a transaction must not silently rewrite its source template.

### categories

Suggested fields:
- `id`
- `name`
- `type`: `income | expense | both`
- `icon`
- `color`
- `isDefault`
- `createdAt`
- `updatedAt`

Rules:
- Prevent deletion of a category that is still referenced unless transactions are reassigned or the user confirms a safe alternative.
- Seed a small sensible default set, but allow user-created categories.
- Default categories cannot be deleted.
- If a user-created category is referenced, deletion requires an explicit reassignment category; the repository updates referenced transactions before removing the category.

### recurring_transactions

Represents a rule/template, not an actual transaction.

Suggested fields:
- `id`
- `title`
- `type`: `income | expense`
- `amountMinor`
- `currency`
- `categoryId`
- `frequency`: `weekly | monthly | yearly | custom`
- `interval`: positive integer
- `startDate`
- `nextDueDate`
- `endDate`: optional
- `dayOfMonth`: optional
- `monthOfYear`: optional
- `handlingMode`: `prompt | automatic`
- `status`: `active | paused | ended`
- `lastProcessedOccurrenceKey`: optional
- `createdAt`
- `updatedAt`

Rules:
- Define behavior for dates such as the 29th, 30th, or 31st in shorter months. Recommended default: clamp to the last day of the target month.
- Define leap-day behavior for yearly schedules.
- Monthly schedules retain the original day-of-month anchor (29, 30, or 31) and clamp each target month to its last day.
- Leap-day yearly schedules use February 29 in leap years and clamp to February 28 in non-leap years.
- Missed occurrences are processed from `nextDueDate` through the local date when the app starts or returns to the foreground.
- In `prompt` mode, missed occurrences remain due until the user confirms or skips each one. Confirmation can edit the title, amount, or accounting date for that occurrence without changing the rule.
- In opt-in `automatic` mode, missed occurrences create actual recurring transactions through the foreground date.
- `skip` advances the rule without creating an actual transaction.
- Use occurrence keys such as `recurring:<ruleId>:<YYYY-MM-DD>`.
- Do not create duplicates when the app is opened repeatedly.
- Automatic mode should be opt-in.

### subscriptions

Represents a subscription definition.

Suggested fields:
- `id`
- `name`
- `provider`
- `categoryId`
- `amountMinor`
- `currency`
- `billingInterval`: `weekly | monthly | quarterly | yearly | custom`
- `intervalCount`: positive integer
- `startDate`
- `lastPaymentDate`: optional
- `nextRenewalDate`
- `endDate`: optional
- `status`: `active | paused | cancelled | expired | archived`
- `dayOfMonth`: optional monthly anchor used to preserve month-end renewal behavior
- `customUnit`: optional `day | week | month | year` unit for custom intervals
- `paymentMethodLabel`: optional, non-sensitive display label only
- `website`: optional
- `reminderDays`: array of non-negative integers, e.g. `[7, 3, 1, 0]`
- `notes`: optional
- `createdAt`
- `updatedAt`

Rules:
- Never store card numbers, CVV, passwords, or payment credentials.
- `nextRenewalDate` must be updated after a payment is recorded or schedule details change.
- Cancellation must preserve history and stop future forecasts after the effective date.
- Pausing must stop future renewal reminders/forecasts until resumed.
- Monthly equivalent is derived, not stored as the authoritative price.
- For custom intervals, require an explicit, well-defined interval unit/count.

### budgets

Suggested fields:
- `id`
- `categoryId`
- `period`: `monthly`
- `year`
- `month`
- `limitMinor`
- `currency`
- `createdAt`
- `updatedAt`

Rules:
- Budget usage is calculated from actual expense transactions in the relevant period.
- Do not count subscription monthly equivalents as actual expenses in the month; count the actual payment transaction.
- If rollover is implemented, model it explicitly and document the calculation.
- Task 06 implements repository-backed monthly budgets without rollover.
- Budget uniqueness is enforced by category, year, month, and currency at the repository boundary.

### settings

Suggested fields:
- `id`: use a stable singleton identifier
- `defaultCurrency`
- `locale`
- `timeZone`
- `theme`
- `monthlyReminderEnabled`
- `monthlyReminderDay`
- `monthlyReminderTime`
- `notificationPermissionState`: cached informational state only; native OS state is authoritative
- `createdAt`
- `updatedAt`

### notification_preferences (optional)

Use only if a separate collection is genuinely useful. Otherwise keep preferences in settings and derive schedules.

Suggested fields:
- `id`
- `kind`: `monthly_review | subscription_renewal | recurring_due`
- `enabled`
- `daysBefore`: optional array
- `time`
- `createdAt`
- `updatedAt`

## Derived values

Do not persist derived totals unless there is a measured performance need and a reliable invalidation strategy.

- Monthly income = sum of actual income transactions in month.
- Monthly expenses = sum of actual expense transactions in month.
- Net cash flow = income minus expenses.
- Subscription monthly equivalent:
  - weekly: amount × 52 / 12
  - monthly: amount
  - quarterly: amount / 3
  - yearly: amount / 12
  - custom: calculate from a clearly defined interval and document assumptions
- Upcoming subscription payments: active subscriptions whose next renewal date is within the requested horizon.
- Annualized subscription cost: normalized monthly equivalent × 12, with clear labeling.

Use integer-safe arithmetic and define rounding rules for normalized display values. Keep the original amount and currency intact. Do not sum different currencies without an explicit conversion source; since the app is offline, do not invent exchange rates.

## Indexes and uniqueness

Create indexes for common queries:
- transactions by date, type, categoryId, subscriptionId
- recurring rules by status and nextDueDate
- subscriptions by status and nextRenewalDate
- budgets by year, month, categoryId

Enforce idempotency through deterministic occurrence keys and uniqueness where supported. If storage does not provide unique secondary constraints, implement a transaction-safe repository operation and test repeated execution.

## Backup and restore

- Backup format identifier: `offline-personal-finance`
- Current backup version: `1`
- Current application schema version: `1`
- Backup JSON includes `format`, `backupVersion`, `schemaVersion`, `exportedAt`, and `data`.
- `data` contains all user-owned collections: `transactions`, `categories`, `recurring_transactions`, `subscriptions`, `budgets`, and `settings`.
- Backups contain no payment credentials or secrets. The subscription model stores only a non-sensitive payment-method label.
- Imports are accepted only when the format, backup version, schema version, export timestamp, collection arrays, required fields, and unique document IDs validate successfully.
- Unsupported backup versions or database schema versions are rejected explicitly.
- Restore behavior is replacement, not merge: every collection is replaced by the backup contents after validation.
- Before replacement, the current backup snapshot is saved locally under the Capacitor Preferences recovery key `restore-recovery-snapshot-v1`.
- If collection insertion fails during restore, the implementation attempts to replace the partial restore with the pre-restore snapshot.
- CSV export contains transaction date-only values, integer minor units, locale-formatted decimal amounts, currency codes, category and source metadata, and RFC-style quoted fields. Formula-leading CSV text is escaped with an apostrophe.
- JSON and CSV downloads use browser Blob downloads, which require no remote service. Native file/share plugins are not required for the current web and Capacitor WebView flow, but physical-device download behavior remains a platform smoke-test item.
