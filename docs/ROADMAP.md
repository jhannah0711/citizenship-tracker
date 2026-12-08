# Roadmap

| Phase | Planned scope |
| --- | --- |
| 0 | Local app shell, route placeholders, dashboard empty states, database schema, preferences, and verification |
| 1A | Local applicant profile creation and editing, validation, and a dashboard summary |
| 1B | Local application record management and profile-to-application relationship |
| 1C | Dashboard integration with reactive applicant and application summaries, a local calendar countdown, and next actions |
| 1D | Runtime record checks, normalization, cross-record validation, and concurrent edit protection |
| 1E | Testing and documentation |
| 2 | Physical presence and eligibility tools after validating requirements against official sources, plus a personal document checklist |
| 3 | Application preparation, manual IRCC updates, timeline, deadlines, correspondence notes, and expenses |
| 4 | Citizenship test preparation, ceremony and passport planning, and reference resources |

Phase 1B links each application to an existing applicant UUID. Before exposing profile deletion, define how to handle dependent records. Phase 1C reads the linked records using that stable applicant ID. The next planned work is Phase 2, starting with Travel History and then Physical Presence. Its design is pending. See the [Phase 1 handoff](PHASE_1_HANDOFF.md).
