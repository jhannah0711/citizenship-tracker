# Architecture

## Source layout

| Area | Responsibility |
| --- | --- |
| `src/assets` | Build-time static assets |
| `src/components/common` | Shared buttons, cards, badges, page headers, and feedback states |
| `src/components/layout` | Responsive shell, sidebar, breadcrumbs, and preference shortcuts |
| `src/components/dashboard` | Application journey summary and empty states |
| `src/features` | Applicant profile form and validation, plus reserved modules for eligibility, travel, documents, application, IRCC, study, timeline, and communication |
| `src/pages` | Dashboard, profile, settings, route placeholders, and 404 |
| `src/database` | Dexie schema and database instance |
| `src/services` | Settings and applicant profile repositories |
| `src/hooks` | Reactive preferences and document-level theme and language |
| `src/types` | Persisted record types |
| `src/utils` | Reserved for shared pure utilities |
| `src/constants` | Route and navigation metadata |
| `src/locales` | i18next setup and English and Korean catalogs |
| `src/styles` | Tailwind entry point, design tokens, and responsive styles |
| `tests` | Playwright Chromium tests |

React Router renders pages under a shared shell. The dashboard, profile, and settings have dedicated pages. The browser data router blocks internal navigation while a profile form has unsaved changes. The form registers a browser before-unload handler for reloads and tab exits. Future feature routes use a translated placeholder based on the route metadata. Unknown addresses render a 404 view in the shell. Static deployments using these browser routes require an index.html fallback for direct navigation.

## IndexedDB schema

Database name is `citizenship-tracker`. The initial Dexie schema is version 1.

| Table | Primary key | Additional indexes | Record fields |
| --- | --- | --- | --- |
| `settings` | `id` (singleton `preferences`) | — | `theme`, `language`, `createdAt`, `updatedAt` |
| `profiles` | `id` | — | `firstName`, `lastName`, `dateOfBirth`, `countryOfCitizenship`, `permanentResidentSince`, `firstArrivalDate`, `province`, `city`, `notes`, `createdAt`, `updatedAt` |
| `applications` | `id` | `applicantId` | `applicantId`, `createdAt`, `updatedAt` |

All IDs are strings and timestamps use UTC ISO 8601 strings. Preference updates merge inside a write transaction so concurrent changes to separate fields are preserved. Defaults are English and system theme, and the singleton is created on the first change. Phase 1A extends profile values within the existing table, so schema version 1 and all indexes stay in place. Existing metadata-only profile records remain editable under their original IDs. Application record management is deferred.

Pages use reactive hooks for reads and repositories for writes. The profile repository reads the first key in the profiles table as the active applicant under the single-profile rule. Creation checks for an existing record and inserts a UUID inside one IndexedDB write transaction, including across simultaneous browser tabs. Updates keep the ID and creation timestamp and refresh the update timestamp. A future multi-applicant release can add explicit selection while retaining IDs for application relationships.

Names are trimmed at save and must contain a non-whitespace character. Optional fields can be empty. Dates are validated as calendar strings against the browser’s current local date and stored as `YYYY-MM-DD` without converting them to timestamps. Birth is the lower bound for arrival and residency dates when present. The province selector stores a two-letter province or territory code. Validation runs in the form and the repository. A failed write leaves the draft available for retry.

## Privacy

IndexedDB is local to a browser profile and origin. Site data deletion can clear it, and private browsing may discard it when the session ends. The browser stores preferences and optional applicant information locally. There is no backend, account integration, or remote applicant data transfer. Avoid entering government identifiers or credentials in notes. The app provides personal records. IRCC remains the source of official processing updates.
