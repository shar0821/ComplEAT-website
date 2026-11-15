# ComplEAT implementation plan

This is the working backlog for the backend and the two website flows. It combines the current project status with the product requirements supplied on 2026-10-26.

## Status legend

- **Complete:** implemented and verified in the current project.
- **Started:** a scaffold or placeholder exists, but the production feature is not complete.
- **Planned:** captured here for implementation after the requirements are finalized.

## Product flows

### Doctor / clinician flow

1. Authenticate as a clinician.
2. View and search the patient database.
3. Open a patient clinical profile.
4. Record nutrition assessments and clinical notes.
5. Create or update a diet/care plan.
6. Review meal compliance, feeding history, and reports.

### User / caregiver flow

1. Authenticate as a patient or caregiver.
2. View the assigned care plan and guidance.
3. Record meals, portions, symptoms, and other requested intake data.
4. Update the daily intake record from the website.
5. View progress and clinician-provided feedback.

## Current API slices

| Flow | Endpoint | Purpose |
| --- | --- | --- |
| Shared | `GET /api/health` | Service health check |
| Shared | `GET /api/flows` | Return flow definitions and capabilities |
| Clinician | `GET /api/flows/clinician/patients` | List patients for the clinical workspace |
| Clinician | `POST /api/flows/clinician/patients/:patientId/care-plan` | Save a care plan |
| Caregiver | `PATCH /api/flows/caregiver/patients/:patientId/intake` | Update intake information |
| Shared | `POST /api/auth/login` | Demo login contract |

## Completed work comparison

| Area | Status | What exists today |
| --- | --- | --- |
| Project separation | Complete | `frontend/` and `backend/` are separate packages. |
| Frontend page organization | Complete | Login, dashboard, patient database, and patient profile pages are under `frontend/src/pages/`. |
| Shared styling | Started | Shared theme variables and primitives are in `frontend/src/styles/theme.css`; the generated page utility styles still need gradual migration. |
| Local logo | Complete | `frontend/src/assets/compleat-logo.png` is used by the login page and copied into the build output. |
| Frontend build | Complete | Dependency-free build produces four HTML pages and a manifest in `frontend/dist/`. |
| Clinician/caregiver flow definitions | Complete | Flow identifiers and starter capabilities are in `backend/src/config/flows.js`. |
| REST API foundation | Started | Health, demo login, patients, care-plan, and intake-update endpoints exist. |
| Real authentication and roles | Started | Google OAuth, file-backed sessions, and allowlisted clinician/caregiver roles exist for local development; production identity and provisioning still need hardening. |
| Persistent clinical data | Planned | Current patient data is in memory and is demo-only. |
| Requirements-driven feature coverage | Started | This document now captures the requested patient and clinician fields; UI/API implementation remains. |

## Backlog

- [x] Create Express API entry point and health endpoint.
- [x] Separate clinician and caregiver flow definitions.
- [x] Add starter clinician care-plan endpoint.
- [x] Add starter caregiver intake-update endpoint.
- [x] Add unit tests for flow configuration and service behavior.
- [x] Move Stitch HTML pages into the frontend page sections.
- [x] Add a dependency-free frontend build and structure test.
- [ ] Add request validation and consistent error response schemas.
- [ ] Replace in-memory patient data with a persistent database.
- [x] Add starter Google authentication, authorization, and role checks.
- [ ] Add audit logging for clinical record changes.
- [ ] Connect the organized HTML pages to the API.
- [ ] Add integration tests for HTTP routes.
- [ ] Review requirements document and convert each requirement into a ticket/test.

## Patient / caregiver requirements

### Navigation

- [ ] Home
- [ ] Assessments
- [ ] Records
- [ ] Progress
- [ ] Contact us
- [ ] Profile / Login

### Home dashboard

- [ ] Display caregiver name.
- [ ] Display caregiver phone.
- [ ] Display caregiver email.
- [ ] Display caregiver notes.
- [ ] Show previous records entered by the caregiver.
- [ ] Show clinician notes in a table below the caregiver records.

### Assessment intake

- [ ] Capture name.
- [ ] Capture age band using a dropdown.
- [ ] Capture main nutritional concern using a dropdown.
- [ ] Capture optional concern details.
- [ ] Add a `Next` step from the initial assessment form to the confirmation step.

### Assessment confirmation

- [ ] Show a confirmation/thank-you message after the assessment is submitted.
- [ ] Explain that appointments are scheduled based on mode and team availability.
- [ ] Tell the user that the team will contact them within 24 hours.
- [ ] Include a friendly “stay connected” message and emoji.
- [ ] Add a `Next` step to registration fee payment.

### Registration fee

- [ ] Show the registration fee.
- [ ] Connect payment to PayPal.
- [ ] Store payment status and associate it with the assessment.
- [ ] Handle payment success, cancellation, and failure states.

## Doctor / clinician requirements

### Home dashboard

- [ ] Show the total number of records entered this week.
- [ ] Show a feeding-entry table for the current week.
- [ ] Add row numbers.
- [ ] Add display name column.
- [ ] Add assessment title column.
- [ ] Add age band column with dropdown/filter behavior.
- [ ] Add main nutritional concern column.
- [ ] Add concern details column.
- [ ] Add assessment date column.
- [ ] Add follow-up date column with update behavior.
- [ ] Add clinician notes column.
- [ ] Add created-at column.
- [ ] Add updated-at column.

### Patient feeding history

- [ ] Capture patient name/display name.
- [ ] Capture date of birth.
- [ ] Capture gestational age at birth.
- [ ] Capture type of birth using a dropdown.
- [ ] Capture birth weight in kilograms.
- [ ] Capture birth length in centimeters.
- [ ] Capture NICU admission using a dropdown.

### Feeding history: 0–6 months

- [ ] Capture feeding type.
- [ ] Capture breastfeeding notes.
- [ ] Capture formula brand/type.
- [ ] Capture formula preparation notes.
- [ ] Capture feeding frequency.
- [ ] Capture typical volume per feed in milliliters.
- [ ] Capture whether there are feeding difficulties.
- [ ] Capture feeding-difficulty details.

## Suggested feature sequence

1. Finalize the requirements document, including exact dropdown values, required fields, validation rules, and payment amount.
2. Define shared data models for users, caregivers, patients, assessments, feeding entries, clinician notes, follow-ups, and payments.
3. Add request validation and route-level integration tests to the backend.
4. Implement caregiver registration and assessment submission first, including confirmation and payment states.
5. Implement clinician dashboard queries and the weekly feeding-entry table.
6. Implement patient birth and 0–6 month feeding-history forms.
7. Add real authentication, role-based access, persistent storage, and audit logging before production use.
8. Connect the organized HTML pages to the API and migrate repeated utility classes into reusable components/styles.

## Implementation approach

1. Add the requirements document and map each requirement to a flow, API contract, data model, and test.
2. Stabilize request/response schemas before connecting the pages.
3. Add validation and persistence before using real clinical data.
4. Add authentication, authorization, and audit logging before deployment.
5. Connect each HTML screen incrementally, keeping clinician and caregiver navigation separate.
6. Verify each feature with unit tests and route-level integration tests.

## Notes

- The current data and login behavior are demo-only and intentionally contain no real credentials.
- No database, external service, or production authentication provider has been configured.
- The original Stitch folders retain reference assets; the HTML files have been moved into the frontend page sections.
- PayPal, production identity provisioning, persistent clinical storage, and clinical audit logging are not configured.
