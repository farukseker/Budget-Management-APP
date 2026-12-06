# Development Guide

## Before implementation

Inspect the repository. Do not overwrite an existing application structure or package configuration without understanding it.

Record:
- Existing framework and versions
- Package manager
- Available scripts
- Capacitor platforms configured
- Existing tests and lint/type-check setup
- Existing persistence or notification dependencies

## Suggested setup

If starting from an empty repository, use the project owner's chosen Vue + TypeScript + Capacitor setup. Do not scaffold a second app inside an existing app.

Potential dependencies to evaluate:
- `rxdb`
- Compatible RxDB IndexedDB/Dexie storage adapter
- `@capacitor/core`
- `@capacitor/local-notifications`
- `@capacitor/app`
- `@capacitor/filesystem` if needed for backup
- `@capacitor/share` if needed for sharing exports
- `vitest`

Verify package versions and current official documentation before installation.

## Commands

Use the commands actually present in `package.json`. Typical checks may include:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Do not assume these scripts exist. If they do not, inspect the project and report the available checks.

## Platform validation

Web preview is not sufficient for native capability verification.

Test on:
- Android emulator or physical Android device
- iOS simulator or physical iOS device when available

Validate:
- Local database survives app restarts.
- Notification permission flow works.
- Scheduled notifications can be created, updated, and cancelled.
- Notification behavior is documented for OS restrictions.
- Backup files can be exported and restored.

## Date and money test cases

Test:
- Month ends with 28, 29, 30, and 31 days
- Leap years
- Year boundaries
- Time-zone changes where relevant
- Currency minor-unit handling
- Large monetary values
- Rounding of normalized subscription costs
- Duplicate recurring processing
- Cancelled and paused subscriptions
