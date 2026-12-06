# Task 08 - Backup and Data Export/Import

## Status
Completed

## Objective
Allow users to export a local backup and restore their data safely without a server.

## Dependencies
Tasks 01, 02, 03, 04, and 06.

## Requirements
- [x] Define a versioned backup file format.
- [x] Export all user-owned collections and required metadata.
- [x] Include schema/backup version and export timestamp.
- [x] Validate backup structure before import.
- [x] Provide a clear restore confirmation and explain whether restore replaces or merges data.
- [x] Prefer a safe restore flow that creates a recoverable snapshot before destructive replacement.
- [x] Handle unsupported backup versions.
- [x] Provide CSV export for transactions where practical.
- [x] Avoid exporting secrets; payment credentials must not exist in the data model.
- [x] Use Capacitor file/share capabilities if required and verify platform behavior.

## Acceptance Criteria
- Exported backup can be restored into a clean installation.
- Invalid or corrupted backups are rejected without damaging existing data.
- Restore behavior is explicit and tested.
- Backup versioning and migration compatibility are documented.
- CSV export uses correct escaping, date, amount, and currency formatting.

## Testing
- [x] Full backup export
- [x] Restore into empty database
- [x] Invalid/corrupt file rejection
- [x] Version compatibility
- [x] CSV escaping and formatting
- [x] Restore failure recovery

## Implementation Notes
- Backup JSON uses format `offline-personal-finance`, backup version `1`, and application schema version `1`.
- Restore explicitly replaces all collections and saves `restore-recovery-snapshot-v1` through Capacitor Preferences before replacement.
- Failed restores attempt to restore the pre-restore snapshot and return a clear error if both restore and recovery fail.
- CSV export is browser-download based and requires no remote service or secret data.
- Native file/share plugins are not required for the web-content flow; physical-device download behavior remains for Task 09 platform validation.

## Files Changed
- `src/data/backup.ts`
- `src/components/ExpenseTracker.vue`
- `src/data/database.test.ts`
- `docs/DATABASE.md`
- `docs/ARCHITECTURE.md`
- `tasks/08-backup-and-export.md`
- `tasks/TASKS.md`

## Completion Summary
Implemented versioned JSON backup and restore, full collection export, backup structure/schema validation, explicit replacement confirmation, recoverable pre-restore snapshots, unsupported-version rejection, failure rollback, and CSV transaction export.

Important files changed:
- `src/data/backup.ts` - backup format, validation, snapshot storage, replacement restore, rollback, and CSV helpers.
- `src/components/ExpenseTracker.vue` - settings backup dialog, JSON/CSV download actions, file import, confirmation, status, and reload after restore.
- `src/data/database.test.ts` - full export/clean restore, corrupt/unsupported rejection, rollback recovery, and CSV escaping tests.
- `docs/DATABASE.md` and `docs/ARCHITECTURE.md` - backup format, restore semantics, and safety documentation.

Tests and commands run:
- `bun run test` - passed: 34 tests, including backup and CSV cases.
- `bun run build` - passed: Astro production build completed. Existing Vite chunk-size warning remains.
- Local preview: `http://localhost:4321/` returned HTTP 200.

Known limitations:
- Native Android/iOS file download/share behavior was not exercised on physical devices or simulators.
- A recovery snapshot is preserved in Preferences only as the latest restore snapshot; the UI does not yet expose a separate "restore recovery snapshot" action.

Follow-up work:
- Task 09 should exercise backup downloads and restore/import on Android/iOS and add a recovery-snapshot restore action if needed.
