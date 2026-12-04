# Roadmap

| Phase | Planned scope |
| --- | --- |
| 0 | Local app shell, route placeholders, dashboard empty states, database schema, preferences, and verification |
| 1 | Minimal applicant profile and application records, then manual travel history with validated dates and edit/delete flows |
| 2 | Physical presence and eligibility tools after validating requirements against official sources, plus a personal document checklist |
| 3 | Application preparation, manual IRCC updates, timeline, deadlines, correspondence notes, and expenses |
| 4 | Citizenship test preparation, ceremony and passport planning, and reference resources |

Phase 1 should establish and test the profile-to-application relationship, add explicit versioned migrations for new fields, and cover travel date boundaries before the tracker relies on those records for calculations. Define delete behavior and what data each field needs before exposing the forms.
