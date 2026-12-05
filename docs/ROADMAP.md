# Roadmap

| Phase | Planned scope |
| --- | --- |
| 0 | Local app shell, route placeholders, dashboard empty states, database schema, preferences, and verification |
| 1A | Local applicant profile creation and editing, validation, and a dashboard summary |
| 1B | Application record management, profile-to-application relationship, and deletion design |
| 1C | Manual travel history with validated dates and edit/delete flows |
| 2 | Physical presence and eligibility tools after validating requirements against official sources, plus a personal document checklist |
| 3 | Application preparation, manual IRCC updates, timeline, deadlines, correspondence notes, and expenses |
| 4 | Citizenship test preparation, ceremony and passport planning, and reference resources |

Phase 1B should use the existing applicant UUID as the application relationship key. Define how to handle existing dependents before exposing profile deletion. Phase 1C should cover travel date boundaries before those records inform calculations.
