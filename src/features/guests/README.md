# Guests feature (guest management, sharing and RSVP tracking)

`/dashboard/guests` — add, edit and delete guests, search and filter by response, statistics (total, attending, declined, awaiting, response rate, capacity), and invitation sharing (copy link, preview, WhatsApp, email, native share). Every guest also has a personal link (`?guest=<id>`).

- Guests reply on the public page `/invitation/:eventId` (see `invitations`). A reply from a personal link, or from a name already on the list, updates that guest instead of creating a duplicate.
- `services/guests.service.ts` — **mock** backend (`velora:guests`). RSVPs saved by the first version (`velora-rsvp-responses`) are imported once.
