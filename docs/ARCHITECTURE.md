# Architecture

## Source layout

| Area | Responsibility |
| --- | --- |
| `src/assets` | Build-time static assets |
| `src/components/common` | Shared buttons, cards, badges, page headers, and feedback states |
| `src/components/layout` | Responsive shell, sidebar, breadcrumbs, and preference shortcuts |
| `src/components/dashboard` | Application journey summary and empty states |
| `src/features` | Reserved modules for profile, eligibility, travel, documents, application, IRCC, study, timeline, and communication |
| `src/pages` | Dashboard, settings, route placeholders, and 404 |
| `src/database` | Dexie schema and database instance |
| `src/services` | Settings repository and persistence defaults |
| `src/hooks` | Reactive preferences and document-level theme and language |
| `src/types` | Persisted record types |
| `src/utils` | Reserved for shared pure utilities |
| `src/constants` | Route and navigation metadata |
| `src/locales` | i18next setup and English and Korean catalogs |
| `src/styles` | Tailwind entry point, design tokens, and responsive styles |
| `tests` | Playwright Chromium tests |

React Router renders pages under a shared shell. The dashboard and settings have dedicated pages. Future feature routes use a translated placeholder based on the route metadata. Unknown addresses render a 404 view in the shell. Static deployments using these browser routes require an index.html fallback for direct navigation.

## IndexedDB schema

Database name is `citizenship-tracker`. The initial Dexie schema is version 1.

| Table | Primary key | Additional indexes | Record fields |
| --- | --- | --- | --- |
| `settings` | `id` (singleton `preferences`) | — | `theme`, `language`, `createdAt`, `updatedAt` |
| `profiles` | `id` | — | `createdAt`, `updatedAt` |
| `applications` | `id` | `applicantId` | `applicantId`, `createdAt`, `updatedAt` |

All IDs are strings and timestamps use UTC ISO 8601 strings. Preference updates merge inside a write transaction so concurrent changes to separate fields are preserved. Defaults are English and system theme, and the singleton is created on the first change. Profile and application tables are empty until a later phase supplies an entry workflow.

Pages consume a preferences hook and use repository methods for reads and writes. The hook adapts reactive Dexie reads for React. A future storage adapter can replace the repository and update subscription at this boundary while keeping the page interface intact. Changes to persisted tables require an explicit versioned migration.

## Privacy

IndexedDB is local to a browser profile and origin. Site data deletion can clear it, and private browsing may discard it when the session ends. This phase stores preferences only and has no backend, account integration, or remote applicant data transfer. The app provides personal records. IRCC remains the source of official processing updates.
