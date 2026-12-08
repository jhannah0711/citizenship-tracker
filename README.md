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
| `npm run test:coverage` | Run Vitest with V8 coverage and regression thresholds |
| `npm run test:e2e:smoke` | Run the optional Firefox and WebKit smoke scenario |
| `npm run test:e2e` | Build and test the production preview with Chromium on localhost port 4173 |
| `npm run build` | Type-check and generate `dist/` |
| `npm run preview` | Preview the production build locally |

## Current scope

React, TypeScript, Vite, Tailwind CSS, React Router, and Lucide power the shell and dashboard. i18next provides English and Korean translations. Dexie and Dexie React Hooks connect preferences to browser-local IndexedDB.

The dashboard shows the active applicant, their linked application, and a suggested next action. Its countdown uses the browser’s local calendar and a target date you enter. The Application page is where you record your status and submission date. The dashboard reads local changes as they happen and offers retry when a database read fails. Planning and status information comes from your personal records. The later-phase cards still show empty states. Settings supports English and Korean plus light, dark, and system themes. Applicant Profile supports creating, viewing, and editing one active applicant. Application supports one locally tracked adult citizenship grant record per applicant. Travel history, eligibility, uploads, integrations, accounts, and synchronization are planned for later phases.

Only first and last names are required. Optional dates must be valid, on or before the browser’s local calendar day, and consistent with the date of birth when it is provided. Arrival and permanent residency dates can be entered in either order. Save commits changes to IndexedDB. A profile’s permanent residency date cannot move past its linked application’s submitted date. If another tab saves a newer version, the stale editor keeps its draft and asks you to cancel and confirm before returning to the latest saved record. Cancel and navigation away prompt before discarding a changed form.

Preferences, profile information, and application records are stored by browser profile and origin. Changing browsers, ports, or profiles gives you separate storage. Clearing site data removes all local records. The optional application number and UCI are stored in this browser and displayed on the Application page. Keep passport numbers, SINs, UCIs, credentials, and sensitive documents out of profile notes and the repository. Profile deletion and application history are deferred.

See the [user guide](docs/USER_GUIDE.md), [architecture](docs/ARCHITECTURE.md), [data model](docs/DATA_MODEL.md), [testing guide](docs/TESTING.md), [Phase 1 handoff](docs/PHASE_1_HANDOFF.md), [roadmap](docs/ROADMAP.md), and [changelog](CHANGELOG.md).
