# Templates feature (gallery, preview, editor, live preview)

| Route | Page |
| --- | --- |
| `/templates` and `/dashboard/templates` | `TemplateGalleryPage` — filter by event type, preview with sample data, pick a template |
| `/dashboard/events/:id/invitation` (`?template=<id>`) | `InvitationEditorPage` — fields, live preview, switch templates, save |

## How it fits together
- `registry.ts` is the **only** place that lists templates. To add one: build `designs/MyTemplate.tsx` (it only draws `data`), then add one entry (`fields`, `required`, `defaultColor`). It appears in the gallery, editor, home page and tests automatically.
- All templates share one `InvitationData` shape (`types.ts`), so **switching templates keeps what was typed**. The color follows the new template unless the person chose their own.
- The editor starts from the event (title, date, time, venue, schedule as agenda) via `utils/prefill.ts`, and saves one design per event with `services/invitationDesign.service.ts` (**mock**, localStorage `velora:invitation-designs`).
- The public page `/invitation/:eventId` (see `invitations`) shows the saved design above the RSVP form. Deleting an event deletes its design.
- Choosing a template while logged out asks to log in and returns to the same template afterwards.
