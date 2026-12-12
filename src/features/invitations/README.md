# Invitations feature (public invitation and RSVP)

`/invitation/:eventId` — public page (no login, no site navigation). Shows the event's saved template design (see `templates`) or, if none, a default layout with cover, date, time, location and schedule. Guests enter their name, answer yes or no and can leave a message for the guestbook. `?guest=<id>` opens a personal link for a listed guest.

- Reads the event through `getInvitationEvent` (only invitation fields are exposed) and writes through `guests.service` and `memories.service`.
- Data lives in the browser (mock backend), so the link works in the same browser until a real API is connected.
