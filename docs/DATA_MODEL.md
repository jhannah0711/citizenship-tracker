# Data model

Dexie opens `citizenship-tracker` with schema version 1. Values are local to one browser profile and origin.

| Store | Key | Secondary index | Fields |
| --- | --- | --- | --- |
| `settings` | `id` fixed to `preferences` | None | `theme` (light, dark, system), `language` (en, ko), `createdAt`, `updatedAt` |
| `profiles` | `id` string UUID for new records | None | Required `firstName`, `lastName`, `createdAt`, `updatedAt`. Optional `dateOfBirth`, `countryOfCitizenship`, `permanentResidentSince`, `firstArrivalDate`, `province`, `city`, `notes`, `revision`. |
| `applications` | `id` string UUID for new records | `applicantId`, non-unique | Required `applicantId`, `applicationType`, `status`, `createdAt`, `updatedAt`. Optional `targetApplicationDate`, `submittedDate`, `applicationNumber`, `uci`, `notes`, `revision`. |

Settings default to English and system theme. Phase 1 supports one active applicant and one application per applicant. Completed, withdrawn, and refused records still occupy that slot. The application type is `adult_grant`. Status values are `draft`, `preparing`, `ready_to_submit`, `submitted`, `in_progress`, `completed`, `withdrawn`, and `refused`.

Profile dates may be empty and cannot be in the future. Arrival and permanent residency cannot precede a supplied birth date. The application target may be in the future. The submission may not be in the future or before a supplied residency date. Submitted, in-progress and completed records require a submitted date. The target date does not constrain the submission date. Date-only values use strict `YYYY-MM-DD`. Metadata timestamps are UTC ISO strings. Application numbers and UCIs are text and keep leading zeroes.

Repositories enforce applicant references and keep IDs, applicant links, and creation timestamps stable during updates. Successful writes set a new UTC update timestamp and revision UUID. Metadata-only legacy rows and rows without revisions remain readable. A legacy row receives its first revision when it is saved. The second writer using the original empty revision encounters a conflict. Revision fields require no index change or migration. See [Architecture](ARCHITECTURE.md) for transaction boundaries and recovery behavior.
