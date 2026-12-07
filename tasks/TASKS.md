# Development Roadmap

Statuses: `Pending`, `In Progress`, `Blocked`, `Completed`.

| ID | Task | Dependencies | Status |
|---|---|---|---|
| 00 | Project inspection and setup | None | Completed |
| 01 | Local document database layer | 00 | Completed |
| 02 | Categories and transaction management | 01 | Completed |
| 03 | Recurring income and expense engine | 01, 02 | Completed |
| 04 | Subscription management | 01, 02 | Completed |
| 05 | Local notification system | 00, 03, 04 | Completed |
| 06 | Monthly budget management | 01, 02 | Completed |
| 07 | Dashboard and reports | 02, 03, 04, 06 | Completed |
| 08 | Backup and data export/import | 01, 02, 03, 04, 06 | Completed |
| 09 | Integration testing, accessibility, and polish | 00-08 | In Progress |

## Execution rules

1. Start with Task 00.
2. Do not start a task until its dependencies are completed.
3. Work on one task at a time.
4. Update the corresponding task file and this roadmap after each task.
5. A task is complete only after its acceptance criteria and tests pass.
6. If blocked, record the blocker and stop dependent work.
7. Do not automatically proceed through architecture decisions that require user approval.

## Current progress

Tasks 00-08 are marked Completed. Task 09 remains In Progress; the five finance pages use explicit document URLs that work with Capacitor Android's local server, and the interface now supports Turkish and English. Android startup was restored after aligning the Java package and Gradle application ID. Settings is available from the mobile header and dock, and the mobile settings dialog now stacks actions and scrolls within narrow viewports. Native notification/platform validation and other remaining release checks are outstanding.
