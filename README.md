# Offline Personal Finance Manager

An offline-first personal finance application for tracking income, expenses, recurring transactions, subscriptions, budgets, and financial reports.

The application is intended to run locally on Android/iOS through Capacitor. No backend, hosted database, account system, or remote API is required.

|![App main page](./.images/Screenshot_20261208_025659.png)|![App subscriptions page](./.images/Screenshot_20261208_022040.png)|
|---|---

## Product goals

- Keep financial data on the user's device.
- Work without an internet connection.
- Track actual cash flow separately from budget/planning values.
- Support recurring income and expenses without creating duplicate transactions.
- Track subscription renewal dates, upcoming charges, and normalized monthly/annual costs.
- Schedule local notifications through the operating system.
- Provide export and backup functionality.

## Initial technical direction

- Vue 3
- TypeScript
- Capacitor
- RxDB for document-oriented application data
- IndexedDB/Dexie storage as the initial WebView-compatible persistence adapter
- `@capacitor/local-notifications` for local notifications
- Vitest for unit tests
- Playwright or the project's existing end-to-end test tooling, if appropriate

Important: Do not assume that every RxDB storage adapter is free or compatible with Capacitor native builds. Verify current RxDB licensing, adapter availability, and Android/iOS behavior before selecting or installing an adapter. The default plan is RxDB + Dexie/IndexedDB unless project constraints justify a different local adapter. Do not introduce a server.

## Scope

### Included
- Income and expense transactions
- Categories
- Recurring transaction templates
- Subscription lifecycle and renewal tracking
- Monthly and annual cost summaries
- Upcoming payment calendar/list
- Local notifications
- Monthly category budgets
- Dashboard and reports
- Local backup and export

### Excluded unless explicitly approved
- Backend/API
- Cloud synchronization
- User accounts and authentication
- Bank integrations or automatic bank transaction imports
- Payment processing
- AI categorization requiring a remote service
- Remote push notifications

## Start here

1. Read `AGENTS.md`.
2. Read `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, and `docs/DEVELOPMENT.md`.
3. Read `tasks/TASKS.md`.
4. Execute tasks in dependency order.
