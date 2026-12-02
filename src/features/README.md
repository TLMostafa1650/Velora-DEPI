# Feature ownership

Create feature code inside its own folder. Suggested layout:

```text
features/<feature-name>/
├── pages/
├── components/
├── hooks/
└── types/
```

Planned features:
- `auth`: login, register, forgot password, profile
- `events`: event discovery, categories, event details
- `services`: provider listing, filters, provider details
- `bookings`: booking requests and booking status
- `planner`: create/manage personal events and task checklist
- `budget`: estimated and actual event expenses
- `guests`: guest list and RSVP management
- `invitations`: digital invitations
- `favorites`: saved events and providers
- `home`: public landing page
- `misc`: 404 and shared fallback pages

Only add files when implementation starts; avoid empty placeholder components.
