# Task 01 - Local Document Database Layer

## Status
Completed

## Objective
Implement a reliable local document database and repository layer for application data.

## Dependencies
Task 00.

## Requirements
- [x] Add RxDB and a verified Capacitor-compatible local storage adapter.
- [x] Prefer IndexedDB/Dexie for the initial implementation unless verified constraints require another adapter.
- [x] Create database initialization and lifecycle handling.
- [x] Define versioned schemas for planned collections.
- [x] Implement schema migration strategy.
- [x] Create repository interfaces and implementations.
- [x] Add safe database initialization and error handling.
- [x] Ensure database data survives app restarts.
- [x] Avoid exposing raw database access throughout UI components.
- [x] Add development-only inspection/debugging without logging sensitive financial data.

## Acceptance Criteria
- App initializes the local database without a network connection.
- Data can be created, read, updated, and deleted through repositories.
- Data survives closing and reopening the app.
- Schema versions and migration behavior are documented.
- Tests cover initialization, repository operations, and migration basics.
- No backend/API dependency exists.

## Testing
- [x] Database initialization
- [x] CRUD operations
- [x] Persistence across reinitialization
- [x] Invalid document rejection
- [x] Migration test

## Implementation Notes

- Dexie/IndexedDB is the initial RxDB storage adapter. RxDB and Dexie storage paths remain local and require no network service.
- Documents use AJV schema validation, integer minor currency units, ISO date/time fields, stable ids, and required idempotency fields.
- Database initialization is singleton-based and closes cleanly without deleting persisted data.
- Indexed transaction fields include date, type, categoryId, subscriptionId, and occurrenceKey.
- The migration plugin is registered and transaction schema version 1 includes a version-zero-to-one strategy that preserves description and adds title/empty idempotency fields.
- Development-only debug snapshot counts collection documents but does not log document contents.

## Files Changed

- `src/data/database.ts`
- `src/data/schemas.ts`
- `src/data/migrations.ts`
- `src/data/repositories.ts`
- `src/data/types.ts`
- `src/data/money.ts`
- `src/data/database.test.ts`
- `src/components/ExpenseTracker.vue`
- `src/app.js`
- `vitest.config.ts`
- `package.json`
- `docs/DATABASE.md`

## Completion Summary

- Implemented RxDB initialization, lifecycle close/reopen handling, AJV validation, Dexie/IndexedDB persistence, versioned collection schemas, migration registration, repository interfaces, transaction CRUD, settings singleton, and development-only document-count inspection.
- Replaced the UI's raw localStorage/Preferences persistence with the transaction repository and integer minor-unit parsing.
- Tests and commands run:
  - `bun run test` - passed: 6 tests.
  - `bun run build` - passed.
- Known limitations:
  - Android/iOS WebView persistence still needs native-device restart validation.
  - Migration coverage currently verifies the registered strategy directly and collection initialization; a full storage-level old-schema fixture can be added after migration needs mature.
