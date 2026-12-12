# Eventora — Team Starter

A shared React + TypeScript + Vite starter structure for the Eventora team.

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
