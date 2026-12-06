# Agent Instructions

## Mission

Build and maintain an offline-first personal finance application. The app must work locally on the device and must not depend on a backend or remote API.

## Mandatory workflow

1. Before coding, inspect the existing repository and identify its framework, package manager, scripts, and current implementation.
2. Read this file and all relevant documents in `docs/`.
3. Read `tasks/TASKS.md`, then read the complete task file before starting that task.
4. Work on one task at a time.
5. Check task dependencies and confirm they are completed before implementation.
6. Preserve existing working behavior. Do not replace or restructure unrelated code.
7. Write or update tests for implemented behavior.
8. Run the relevant tests, type checks, linting, and build commands available in the repository.
9. Update the task file, `tasks/TASKS.md`, and technical documentation where appropriate.
10. Record actual results. Never claim a test passed unless it was run and passed.

## Product and architecture constraints

- No backend, API server, cloud database, or remote synchronization.
- Financial records must persist locally on the device.
- The core application must remain usable offline.
- Do not store secrets or payment credentials.
- Do not invent bank integrations or imply that transactions are imported automatically.
- Keep actual transactions distinct from recurring templates and budget projections.
- A subscription definition is not itself a payment transaction.
- Create an actual expense transaction only when a payment is recorded or when the user explicitly configures a clearly documented automatic bookkeeping rule.
- Prevent duplicate generated transactions using stable idempotency keys.
- Use integer minor currency units (for example, kuruş) for monetary arithmetic. Do not use floating-point arithmetic for money.
- Store timestamps in ISO 8601 form and distinguish date-only values from instants.
- Respect the user's selected locale, currency, and time zone.
- Do not assume that JavaScript executes while the app is closed. The operating system delivers scheduled local notifications; app-side business logic runs when the app is active.
- Ask for notification permission at a contextually appropriate time, not immediately on first launch without explanation.
- Handle notification permission denial gracefully.

## Dependency and implementation discipline

- Inspect current package versions and official documentation before adding dependencies.
- Prefer existing project dependencies and conventions.
- Do not add a dependency for functionality already provided by the platform or current stack.
- Verify RxDB storage adapter compatibility and licensing before use.
- Do not use Prisma or a remote database.
- Do not introduce a Node.js backend to make persistence work.
- Keep storage access behind a small repository/data-access layer so the UI is not coupled to storage implementation details.
- Validate all persisted data at the application boundary.
- Include schema versioning and a migration strategy.
- Do not silently discard user data during migrations or resets.

## Task status rules

Use these statuses consistently:
- `Pending`
- `In Progress`
- `Blocked`
- `Completed`

Only mark a task `Completed` when all acceptance criteria are satisfied and relevant checks have passed. If an item cannot be completed, mark the task `Blocked` or leave it `In Progress`, and document the reason.

Do not mark checkboxes complete speculatively. Do not change task status just to make the roadmap look complete.

## Completion report

At the end of each task, update its `Completion Summary` with:
- What was implemented
- Important files changed
- Tests and commands actually run
- Test/build results
- Known limitations
- Follow-up work, if any

Then update `tasks/TASKS.md`.

## Git

- Do not reset, clean, force-push, or discard user changes.
- Inspect `git status` before making changes.
- Do not commit unless the user or project instructions explicitly request commits.
- If commits are requested, make one focused commit per completed task.

## When blocked

Stop before making risky assumptions. Record:
- The blocking question or technical limitation
- What was investigated
- Safe options
- The decision needed

Do not silently skip dependencies or modify architecture to work around a blocker.
