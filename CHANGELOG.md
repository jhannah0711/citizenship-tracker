# Changelog

## Unreleased

- Added V8 coverage thresholds, Chromium regression coverage, optional Firefox and WebKit smoke checks, and a GitHub Actions quality workflow.
- Added regression coverage for legacy edit conflicts, write rollback, and keyboard focus. Fixed stale profile error entries masking current field validation.
- Added testing, data model, user guide, and Phase 1 handoff documentation.

## Phase 1D

- Added version-compatible runtime record validation, shared calendar checks, and consistent trimming.
- Prevented stale edits with per-write revision tokens and checked profile residency against recorded submission within a transaction.
- Added localized integrity and conflict feedback and verified two-tab editing and persistent storage.

## Phase 1C

- Connected the dashboard to live local applicant and application records with actionable links and retry on read failures.
- Added localized next actions and a day-based countdown that refreshes at local midnight and yields to submission or final status information.
- Verified same-tab navigation, cross-tab updates, reload persistence, Korean mobile layout, and countdown rollover.

## Phase 1B

- Added local application record creation and editing with a linked applicant, eight statuses, and bilingual validation.
- Reused the version 1 IndexedDB schema and added transaction-safe application creation and shared unsaved-change protection.
- Added application repository and Chromium tests, including recovery from a failed browser storage write.

## Phase 1A

- Added one active local applicant profile with create, view, and edit workflows, bilingual validation and feedback, and unsaved-change protection.
- Added a dashboard profile summary and reused the version 1 profiles table with transactional duplicate prevention.
- Added automated coverage for profile validation, failed writes, concurrent creation, timezones, navigation guards, and browser-restart persistence.

## Phase 0

- Added the responsive Canadian Citizenship Tracker shell, dashboard, settings, translated placeholders, and 404 view.
- Added IndexedDB schema version 1 and a local settings repository with light, dark, and system themes and English and Korean.
- Added strict TypeScript, Tailwind's Vite integration, Vitest with Fake IndexedDB, and Playwright Chromium coverage.
- Added architecture, local setup, privacy, and roadmap documentation.
