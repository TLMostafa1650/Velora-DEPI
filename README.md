# Velora

Plan the perfect event: invitation templates, guest list and RSVPs, budget, tasks, memories and a marketplace of trusted services. React + TypeScript + Vite + Tailwind.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm test` (Vitest: filters, booking rules, mock services and the main UI flows).

## Team rules
- `main`: stable/demo-ready code
- `develop`: integration branch
- `feature/<name>`: individual work
- Open pull requests into `develop`; do not push directly to `main`.
- Agree on shared types and component contracts before changing them.

## Demo account
`demo@velora.com` / `Velora2027`. All data is stored in the browser (mock services), so nothing leaves your machine.

## What is inside
- **Accounts:** register, log in/out, profile editing, protected routes
- **Events:** create, edit, delete, categories, date and place, countdown, schedule timeline
- **Templates:** gallery, preview, event picker, live editor, switch templates, saved per event
- **Invitations:** public link, RSVP, personal guest links, sharing by WhatsApp/email
- **Planning:** guests and statistics, budget and expenses, tasks, memories, photo gallery and guestbook
- **Marketplace:** five service categories, search and filters, provider profiles, favorites, booking requests
- **Home:** looping video hero (`public/videos`, replace with your own footage), scroll animations

## Structure
- `src/app`: app entry, router and providers
- `src/components`: shared layout, UI and common components
- `src/features`: feature-owned pages/components
- `src/data`: mock data for frontend development
- `src/services`: data access layer (replace with API calls when backend exists)
- `src/types`: shared TypeScript contracts
- `src/hooks`: reusable hooks
- `src/lib`: utilities and constants
- `src/styles`: global styles

Each feature is owned by a teammate, but shared components and types should be coordinated.
