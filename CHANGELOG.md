# Changelog

## Unreleased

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
