# Architecture

## Source layout

| Area | Responsibility |
| --- | --- |
| `src/assets` | Build-time static assets |
| `src/components/common` | Shared buttons, cards, badges, page headers, and feedback states |
| `src/components/layout` | Responsive shell, sidebar, breadcrumbs, and preference shortcuts |
| `src/components/dashboard` | Application journey summary and empty states |
| `src/features` | Applicant profile and application forms and validation, dashboard queries and derived state, plus reserved modules for eligibility, travel, documents, IRCC, study, timeline, and communication |
| `src/pages` | Dashboard, profile, application, settings, route placeholders, and 404 |
| `src/database` | Dexie schema and database instance |
| `src/services` | Settings, applicant profile, and application repositories |
| `src/hooks` | Reactive preferences and document-level theme and language |
| `src/types` | Persisted record types |
| `src/utils` | Shared calendar date validation |
| `src/constants` | Route and navigation metadata |
| `src/locales` | i18next setup and English and Korean catalogs |
| `src/styles` | Tailwind entry point, design tokens, and responsive styles |
| `tests` | Playwright Chromium tests |

React Router renders pages under a shared shell. The dashboard, profile, application, and settings have dedicated pages. The browser data router blocks internal navigation while a profile or application form has unsaved changes. The form registers a browser before-unload handler for reloads and tab exits. Future feature routes use a translated placeholder based on the route metadata. Unknown addresses render a 404 view in the shell. Static deployments using these browser routes require an index.html fallback for direct navigation.

## IndexedDB schema

Database name is `citizenship-tracker`. The initial Dexie schema is version 1.

| Table | Primary key | Additional indexes | Record fields |
| --- | --- | --- | --- |
| `settings` | `id` (singleton `preferences`) | — | `theme`, `language`, `createdAt`, `updatedAt` |
| `profiles` | `id` | — | `firstName`, `lastName`, `dateOfBirth`, `countryOfCitizenship`, `permanentResidentSince`, `firstArrivalDate`, `province`, `city`, `notes`, `createdAt`, `updatedAt` |
| `applications` | `id` | `applicantId` | `applicantId`, `applicationType`, `status`, `targetApplicationDate`, `submittedDate`, `applicationNumber`, `uci`, `notes`, `createdAt`, `updatedAt` |

All IDs are strings and timestamps use UTC ISO 8601 strings. Preference updates merge inside a write transaction so concurrent changes to separate fields are preserved. Defaults are English and system theme, and the singleton is created on the first change. Phase 1A extends profile values within the existing table, so schema version 1 and all indexes stay in place. Existing metadata-only profile records remain editable under their original IDs. Phase 1B also extends record values without changing the schema. Existing application rows with a matching applicant load with the default type and status until edited. Existing rows are preserved.

Pages use reactive hooks for reads and repositories for writes. The profile repository reads the first key in the profiles table as the active applicant under the single-profile rule. Creation checks for an existing record and inserts a UUID inside one IndexedDB write transaction, including across simultaneous browser tabs. Updates keep the ID and creation timestamp and refresh the update timestamp. A future multi-applicant release can add explicit selection while retaining IDs for application relationships.

Names are trimmed at save and must contain a non-whitespace character. Optional fields can be empty. Dates are validated as calendar strings against the browser’s current local date and stored as `YYYY-MM-DD` without converting them to timestamps. Birth is the lower bound for arrival and residency dates when present. The province selector stores a two-letter province or territory code. Validation runs in the form and the repository. A failed write leaves the draft available for retry.

## Application records

The repository verifies the applicant and writes the application in one transaction over both tables. An existing record for an applicant occupies the single record slot in every status. The index remains non-unique so future application history can use the same relationship. Updates retain the original application ID, applicant ID, and creation timestamp. Profile deletion is deferred.

The initial type is `adult_grant` and the default status is `draft`. Target dates may be in the future. Submitted dates must be valid calendar dates on or before the browser’s local today and on or after the profile’s permanent residency date if available. Submitted, in-progress, and completed records require a submitted date. Target and actual dates are independent. Optional text is trimmed. The Application page edits the manually recorded status. The dashboard reads that same record.

## Validation and concurrent edits

The feature validators own profile and application rules. Shared calendar helpers validate strict calendar labels, compare them with the browser’s local today or validated bounds, and leave date-only fields separate from UTC metadata timestamps. Write paths trim surrounding whitespace and keep each model’s existing empty-value representation. Profile drafts use empty strings and optional application fields use undefined. Identifiers remain strings and preserve leading zeros and internal characters.

Repositories check record shape at read boundaries, including metadata, required values, dates, application enum values, and linked applicant existence. Safely recognizable legacy records can still be read. Duplicate or malformed stored records surface a localized integrity error. Reads do not alter stored data or present an invalid record as missing. Profile and application forms retain failed drafts. After a conflict, cancel and confirm discard to review the current record observed by the page.

Both repositories issue a new opaque UUID revision on each committed write. The editor supplies its starting revision, which the repository compares inside the same transaction that writes the new value. This works even when two writes share the same timestamp. Version 1 records without a revision remain compatible and receive a revision on their next supported write. The field is unindexed, so the IndexedDB schema stays at version 1. Open older application code is not revision-aware.

Profile updates and application writes use transactions over both profile and application stores. A profile update checks the linked submitted date before accepting a new residency date. An application write checks the latest profile, validates its dates and applicant association, and checks for duplicates. Any rejected operation aborts its transaction without changing the committed rows.

## Dashboard integration

`useDashboardData` observes one query through Dexie React Hooks. It reads the active profile and uses its ID to look up the linked application. Returning to the dashboard starts a subscription and reads the latest records. The subscription also observes same-origin writes from other tabs. Read failures surface a retry button that runs the query again without writing to IndexedDB.

`deriveDashboard` checks the applicant relationship and computes the next action and countdown from the current records. It suppresses the countdown for submitted, in-progress, and terminal statuses, and when a recorded submission date is on or before today. The countdown encodes validated calendar labels as UTC day boundaries for subtraction. The browser’s local calendar supplies the current day. `useLocalToday` schedules the next local midnight and rechecks on focus or visibility changes. These updates require no database writes or polling.

The dashboard uses the existing applicant and application repositories, version 1 schema, and translation catalog. Its summaries omit birth dates, application numbers, UCIs, and private notes. Later-phase cards retain their empty states.

## Privacy

IndexedDB is local to a browser profile and origin. Site data deletion can clear it, and private browsing may discard it when the session ends. The browser stores preferences, applicant information, and application records locally, including the optional application number and UCI. There is no backend, account integration, or remote applicant data transfer. Avoid entering government identifiers or credentials in notes. The app provides personal records. IRCC remains the source of official processing updates.
