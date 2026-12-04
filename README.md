# Citizenship Tracker

A local-first workspace for Canadian permanent residents organizing their citizenship application journey. Citizenship Tracker is an independent personal tracking tool, unaffiliated with Immigration, Refugees and Citizenship Canada (IRCC) or the Government of Canada.

## Run locally

Use Node.js 24 and npm. From the project directory:

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open [localhost:5173](http://localhost:5173). The dev server binds to localhost and exits if the fixed port is unavailable. Chromium is only required for browser tests.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite on localhost port 5173 |
| `npm run typecheck` | Check TypeScript in strict mode |
| `npm run lint` | Run the installed Oxlint configuration |
| `npm test` | Run Vitest with React Testing Library and Fake IndexedDB |
| `npm run test:e2e` | Build and test the production preview with Chromium on localhost port 4173 |
| `npm run build` | Type-check and generate `dist/` |
| `npm run preview` | Preview the production build locally |

## Phase 0

React, TypeScript, Vite, Tailwind CSS, React Router, and Lucide power the shell and dashboard. i18next provides English and Korean translations. Dexie and Dexie React Hooks connect preferences to browser-local IndexedDB.

The dashboard shows empty states for all seven sections. Settings supports English and Korean plus light, dark, and system themes. Other routes introduce their future features. Applicant entry, travel calculations, document uploads, official status integrations, accounts, and synchronization are outside this release.

Preferences are stored by browser profile and origin. Changing browsers, ports, or profiles gives you separate storage. Clearing site data removes preferences. Phase 0 collects no applicant identifiers, government credentials, or document files. Keep personal material out of the repository.

See [Architecture](docs/ARCHITECTURE.md), [Roadmap](docs/ROADMAP.md), and [Changelog](CHANGELOG.md).
