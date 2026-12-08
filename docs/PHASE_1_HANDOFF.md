# Phase 1 handoff

Phase 1 is locally verified. GitHub Actions execution and the manual accessibility checklist remain pending. Phase 2 has not started.

## What ships

| Phase | Verified functionality |
| --- | --- |
| 0 | Responsive React shell and routes, 404, English and Korean, three theme modes, and browser-local preferences |
| 1A | Create, view, and edit one applicant with date checks and draft protection |
| 1B | Create and edit one linked adult citizenship grant application, including a terminal record |
| 1C | Live applicant and application summaries, next action, local-calendar countdown, and read retry |
| 1D | Runtime record checks, transactional date consistency, and revision-based conflict protection |
| 1E | Coverage gates, regression tests, cross-browser smoke tests, quality workflow, and operating documentation |

The stack is React and TypeScript, Vite and Tailwind CSS, React Router, i18next, Dexie and Dexie React Hooks, Vitest with React Testing Library and Fake IndexedDB, Playwright, and Oxlint. Use Node.js 24 and the npm lockfile. Start with `npm ci` and `npm run dev`. Run `npm run build` to create the static build.

## Where to continue

- `src/routes.tsx`, `src/pages/`, and `src/components/` define the shell, pages, and shared UI. Profile and Application are already lazy-loaded.
- `src/features/profile/`, `src/features/application/`, and `src/features/dashboard/` contain feature validation, editors, and derived dashboard logic.
- `src/database/db.ts` owns schema version 1. `src/services/` owns read validation and transactional writes. `src/types/records.ts` defines record shapes.
- `src/utils/calendarDate.ts` handles strict local calendar labels. `src/utils/recordValidation.ts` handles shared runtime checks and text normalization. `src/hooks/useUnsavedChanges.ts` guards dirty forms.

IndexedDB has three stores. Settings use a singleton ID, profiles use stable IDs, and applications use their own ID plus the applicant ID index. Supported writes prevent orphaned applications and keep the single slot occupied even for terminal statuses. Calendar fields use `YYYY-MM-DD`. Metadata timestamps are UTC. Updates preserve IDs, relationships, and creation timestamps. A write checks the starting revision inside the transaction, then saves a new UUID revision. Legacy rows get a token on their next save. See the [data model](DATA_MODEL.md) and [architecture](ARCHITECTURE.md) for field and transaction details.

## Verification record

| Check | Verified baseline | Final |
| --- | --- | --- |
| Vitest | 53 passed | 57 passed, 0 failed |
| Chromium | 19 passed | 20 passed, 0 failed |
| Firefox | No smoke suite | 1 passed |
| WebKit | No smoke suite | 1 passed |
| Typecheck, lint, build, and whitespace check | Passed | Passed |

Vitest covers 83.18% of statements, 78.05% of branches, 81.28% of functions, and 85.50% of lines. The [testing guide](TESTING.md) records coverage boundaries and thresholds. Firefox and WebKit ran one representative workflow each in Playwright on macOS. This does not establish Safari or iOS version coverage.

The production entry chunk is 519.49 kB raw and 165.14 kB gzip. Before Phase 1E it had the same rounded size. Summed across assets, JavaScript was 531,141 bytes raw and 167,958 bytes gzip before, and is 531,175 bytes raw and 167,969 bytes gzip after. Gzip totals sum each file compressed separately. The entry chunk exceeds Vite’s 500 kB warning threshold. A local sourcemap inspection identified React DOM, React Router, Dexie, and i18next as the largest contributors by mapped original source length. This is a ranking, not a measurement of their minified byte shares. No additional code splitting was introduced.

The GitHub Actions workflow was checked as YAML and equivalent verification was run locally. Remote execution has not been observed. At handoff, `main` is four existing commits ahead of `origin/main`, with Phase 1D commit `e0e45a9` at HEAD. Phase 1E changes are uncommitted.

## Phase 2 prerequisites

Reuse stable applicant IDs, the strict calendar utilities, repository transactions, versioned-schema tests, and synthetic browser fixtures. Before changing the schema, define travel-record ownership and migration behavior. Specify date boundary and overlap rules before deriving any totals, and verify applicable official rules before presenting a physical-presence result. The architecture for Phase 2 is still open.

Browser storage is origin- and profile-specific. Automatic backup, sync, merge, and corrupted-record repair are out of scope. Reload older tabs after deploying updates so all editors use current revision checks. Focus, validation announcements, and responsive behavior have targeted automation. Manual screen-reader and visual verification are still useful. The [user guide](USER_GUIDE.md) describes recovery and storage behavior.
