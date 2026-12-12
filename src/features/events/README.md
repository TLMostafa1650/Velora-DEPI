# Events feature

Create, edit, delete and view events under the dashboard.

| Route | Page |
| --- | --- |
| `/dashboard/events` | `MyEventsPage` — search, category and status filters, stats |
| `/dashboard/events/new` | `CreateEventPage` |
| `/dashboard/events/:id` | `EventDetailsPage` — countdown, details, schedule timeline, shortcuts to every planning tool |
| `/dashboard/events/:id/edit` | `EditEventPage` |

Categories: wedding, birthday, graduation, engagement, corporate, baby shower (`utils/eventCategories.ts`). Old `/my-events/*` addresses redirect here.

`services/myEvents.service.ts` is the **mock** backend (localStorage `velora:my-events`). Events belong to the signed-in user, and deleting one also deletes its guests, tasks, budget, memories and invitation design.
