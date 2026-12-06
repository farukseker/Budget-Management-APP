# Task 00 - Project Inspection and Setup

## Status
Completed

## Objective
Inspect the existing repository and establish a safe, reproducible development baseline without destroying existing work.

## Dependencies
None.

## Requirements
- [x] Inspect repository structure and Git status.
- [x] Identify framework, package manager, scripts, and Capacitor configuration.
- [x] Identify existing UI conventions, routing, styling, and test setup.
- [x] Confirm target platforms (Android) from existing project configuration.
- [x] Verify the intended local persistence approach and RxDB adapter compatibility.
- [x] Verify current licensing and availability of required RxDB storage packages.
- [x] Add only missing baseline configuration.
- [x] Ensure secrets and local financial data are excluded from version control where appropriate.

## Acceptance Criteria
- Existing user changes are preserved.
- The current project can be installed and built using documented commands, or blockers are documented.
- Technical decisions and verified versions are recorded.
- No backend or API server has been introduced.
- No feature implementation is started in this task.

## Testing
- [x] Run existing install/build/type-check commands where available.
- [x] Confirm Git working tree changes are understood.

## Implementation Notes

- Framework: Vue 3.5.46 with Astro 7.4.14 and TypeScript 7.0.2.
- Package manager: Bun 1.3.3.
- Capacitor: Core/CLI/Android 9.0.0.
- Target platform: Android project is configured; iOS project is not currently present.
- Persistence: RxDB 17.6.0 with the free Apache-2.0 Dexie RxStorage, backed by IndexedDB in Capacitor WebViews.
- Tests: Vitest 5.1.2 with fake-indexeddb 6.2.9.
- Existing no-test baseline was preserved; Vitest was added only for database verification.

## Files Changed

- No baseline files changed in Task 00.

## Completion Summary

- Inspected the existing repository, package scripts, Capacitor Android configuration, UI structure, docs, and worktree state.
- Verified the project builds with `bun run build`.
- Verified RxDB 17.6.0 and Dexie storage availability and licensing; Dexie is the initial free adapter and no premium adapter or backend is used.
- Known limitation: WebView-native persistence and app restart behavior require Android/iOS device validation before final native acceptance.
