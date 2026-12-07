# Architecture

## Architectural principles

1. Local-first: the device is the source of truth.
2. Offline by default: no network connection is needed for core features.
3. Document-oriented: application entities are stored as documents.
4. Explicit boundaries: UI, domain logic, persistence, and native capabilities remain separate.
5. Correct financial semantics: actual cash flow is not confused with forecasts or budgets.
6. Idempotent automation: recurring processing must never create duplicate records.

## Proposed layers

```text
Vue UI
  |
  v
Application/use-case layer
  |
  +---- Transaction services
  +---- Recurring schedule processor
  +---- Subscription services
  +---- Budget/report services
  +---- Notification scheduler
  |
  v
Repositories / domain interfaces
  |
  v
RxDB collections
  |
  v
Local storage adapter (initially Dexie / IndexedDB)
```

## Astro and Vue component boundaries

Astro owns the document shell and hydrates `ExpenseTracker.vue` as the page's client-side Vue island through `src/layouts/AppLayout.astro`. The static documents `/index.html`, `/recurring/index.html`, `/reports/index.html`, `/budgets/index.html`, and `/subscriptions/index.html` each render one finance page, selected by a typed section prop. Navigation uses explicit `index.html` paths because Capacitor Android's default HTML5 mode maps extensionless paths back to the root document. Keep shared page state and repository access in that root component; render the balance summary, transactions, categories, recurring transactions, subscriptions, budgets, and reports through focused Vue section components under `src/components/expense-tracker/`. Pass data and formatting functions as props and report user actions through typed events so the sections stay presentational and do not access persistence directly.

Keep finance UI chrome on warm-neutral surfaces, reserve semantic green and red for income and expense, and use 16px line icons with a 1.5px stroke. Sidebar and mobile dock links navigate to the corresponding static page; the current page uses a restrained ledger-green marker and `aria-current="page"`. Normal browser history and direct links work without a client-side router.

The settings dialog is available from both the mobile page header and mobile dock, and from the desktop sidebar. On narrow screens the dialog has a viewport-safe maximum height with internal scrolling and stacks its action buttons to avoid horizontal overflow.

The static web build is installable as a PWA shell. `public/sw.js` precaches the five page documents and manifest, then caches same-origin assets and navigation responses, allowing the finance pages to load offline. RxDB remains the local persistence source; the service worker does not cache or proxy financial API data because the app has no backend.

Capacitor native capabilities are accessed through plugins, not directly from domain components.

```text
Vue application
  |
  +-- RxDB + local storage
  |
  +-- Capacitor Local Notifications
  |
  +-- Capacitor App lifecycle
  |
  +-- Optional file-system/share plugins for backup/export
```

## Storage decision

Initial implementation target: RxDB with a compatible IndexedDB/Dexie storage adapter. Capacitor WebViews provide IndexedDB, but the agent must verify behavior on actual Android and iOS builds.

If native SQLite is later required, evaluate an officially supported and compatible RxDB SQLite storage adapter and its licensing. Do not assume a generic SQLite plugin can automatically serve as an RxDB storage adapter. Keep repositories abstract enough that the storage adapter can be replaced without rewriting business logic.

## Core domain concepts

- Transaction: an actual income or expense event.
- Recurring transaction rule: a schedule/template that may generate or prompt for future transactions.
- Subscription: a service contract/plan with billing and renewal metadata.
- Subscription payment: an actual transaction associated with a subscription.
- Budget: a planned spending limit for a category and period.
- Notification preference: a user's reminder settings.
- Scheduled notification: a native OS notification scheduled from those preferences.

## Recurring processing

The app cannot rely on JavaScript timers or background execution while closed.

When the app starts or returns to the foreground:
1. Load enabled recurring rules.
2. Determine occurrences due since the last processed date.
3. Apply the configured handling mode: prompt the user or create a transaction automatically.
4. Use an idempotency key for every occurrence.
5. Record processing progress.
6. Avoid generating future-dated actual transactions unless the user explicitly chooses that behavior.

The default behavior should be `prompt`: show due items for confirmation. An optional `automatic` mode may create records, but must be clearly enabled by the user.

## Subscription accounting

A subscription has a price and billing interval. It does not automatically mean money has been paid.

- Actual payment: record a transaction for the full amount on the actual payment date.
- Monthly equivalent: analytical value used to compare recurring costs.
- Upcoming payment: forecast based on next renewal date.
- Cancelled subscription: no future renewal forecast after its effective cancellation date.
- Paused subscription: exclude future charges while paused, unless the product explicitly models a pause with a known restart date.

For annual plans, the actual cash-flow expense remains the full annual payment in the payment month. The normalized monthly equivalent is annual price divided by 12 and must not be presented as an actual monthly payment.

## Notifications

Use `@capacitor/local-notifications` for local scheduled notifications.

The operating system handles scheduled delivery. The application schedules, updates, and cancels notifications while running. Do not promise exact delivery at an exact minute on all devices; Android exact-alarm permission, OS battery policies, and iOS scheduling behavior may affect timing.

Notification scheduling must be deterministic:
- Stable notification identifiers
- Reconcile scheduled notifications with current preferences and records
- Cancel obsolete reminders
- Avoid duplicate schedules
- Handle permission denial and platform errors
- Re-schedule after relevant changes and app startup

## Dashboard and reports

Dashboard and report values are derived on read from transaction, budget, recurring, and subscription documents. Monthly, yearly, and custom date ranges use date-only boundaries.

- Cash flow income, expense, and net values are grouped by currency.
- Category spending includes actual expense transactions only.
- Budget progress uses actual expenses in the budget category, month, and currency.
- Recent transactions come from the selected report range and are sorted newest first.
- Upcoming recurring items and subscription renewals are forecasts only.
- Subscription normalized monthly cost is analytical and is not added to actual expenses or cash flow.

## Data safety

- Export and restore must be tested.
- Migrations must preserve data.
- Destructive actions require confirmation.
- Never log full financial documents in production logs.
- JSON backups are versioned and include all user-owned collections plus export metadata.
- Restore is an explicit replacement operation, with a pre-restore recovery snapshot and rollback attempt on insertion failure.
- CSV export is transaction-only and uses quoted escaped fields, date-only dates, integer minor units, and explicit currency codes.
