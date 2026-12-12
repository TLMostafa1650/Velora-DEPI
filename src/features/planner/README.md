# Planner feature (task management)

`/dashboard/planner` — tasks for one event: add, edit, delete, status, priority, due date, overdue flag, search, status filter and a progress bar.

- Works on the event chosen in the page header (kept in `?eventId=`), via `events/components/EventScopePage`.
- `services/tasks.service.ts` — **mock** backend (localStorage `velora:tasks`). Replace the bodies with API calls.
