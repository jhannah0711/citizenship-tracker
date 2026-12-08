# Testing

Use Node.js 24 and the npm lockfile. Install Chromium with `npx playwright install chromium` before running the full browser suite. Install Firefox and WebKit with `npx playwright install firefox webkit` for optional smoke checks. Playwright serves the production preview on localhost port 4173 and requires permission to bind that port and launch browser processes.

| Command | Scope |
| --- | --- |
| `npm run typecheck` / `npm run lint` | Strict TypeScript and Oxlint static analysis |
| `npm test` | Pure function tests near the feature code, repository integration in `src/services/*.test.ts`, and React integration in `src/App.test.tsx` |
| `npm run test:coverage` | Same Vitest cases with V8 instrumentation and thresholds |
| `npm run test:e2e` | Full Chromium suite in `tests/*.spec.ts` |
| `npm run test:e2e:smoke` | Firefox and WebKit run `tests/browser-smoke.spec.ts` using `playwright.smoke.config.ts` |
| `npm run build` | Type-check and build production assets in `dist/` |

Vitest uses jsdom and Fake IndexedDB. Repository tests use isolated databases. Playwright creates fresh contexts, and restart scenarios use temporary persistent profiles. All records are synthetic. Fault injection exercises rejected IndexedDB reads and writes or forces a transaction to fail after a request succeeds. Use the same synthetic fixtures and isolation for new tests.

## Coverage

Coverage includes production TypeScript and TSX under `src`. Test files and test setup are excluded. Reports are written to ignored `coverage/` as HTML, JSON summary and LCOV, with a text overview on the console.

| Metric | Before Phase 1E test changes | Final | Global floor |
| --- | ---: | ---: | ---: |
| Statements | 73.08% | 83.18% | 80% |
| Branches | 67.67% | 78.05% | 75% |
| Functions | 69.00% | 81.28% | 78% |
| Lines | 75.36% | 85.50% | 80% |

Calendar and record utilities and application normalization reached 100% line coverage, with a 95% floor. Repositories and stored-record checks reached 100% lines, with a 90% floor. Dashboard derived-data logic reached 100% lines, with a 90% floor. Remaining gaps are concentrated in UI branches such as settings failures, route entry, and editor feedback. Browser assertions exercise these layers separately from Vitest coverage.

## CI and manual checks

The [quality workflow](../.github/workflows/quality.yml) runs on pushes and pull requests with read-only repository permissions. It installs from the lockfile, runs typecheck, lint and coverage, builds, installs Chromium and runs the browser suite. Reports are uploaded for seven days when available. Local verification is recorded in the [handoff](PHASE_1_HANDOFF.md). Remote execution is pending.

Manually check keyboard-only navigation, visible focus, form-error announcements with a screen reader, dark-theme legibility, and narrow Korean layouts. Automated focus, error, and responsive assertions cover selected workflows.

## Browser results

The final macOS run passed 20 Chromium tests, one Firefox smoke test, and one WebKit smoke test. Both smoke engines exercised a terminal application, cross-tab dashboard updates, keyboard focus on discard confirmation, and reload persistence of Korean and dark mode. The full Chromium suite also tested error injection, edit conflicts, mobile layouts, date boundaries, and persistent browser restarts.
