# Budget feature (budget planner and expense tracking)

`/dashboard/budget` — a total budget per event, expenses (add, edit, delete, paid/unpaid), spending by category, usage bar with near-limit and over-budget warnings, search and category filter.

- `services/budget.service.ts` — **mock** backend (`velora:budget-totals`, `velora:expenses`). `summarizeBudget` is a pure, tested function.
