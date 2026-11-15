# ComplEAT Clinical Nutrition Platform

The original Stitch assets remain available for reference, while the HTML pages are organized into a separate frontend package under `frontend/`. The Node.js/Express API is a separate package under `backend/`.

## Structure

```text
backend/
  src/
    config/       # environment and flow definitions
    controllers/  # request/response orchestration
    data/         # temporary in-memory data, replace with a database
    middleware/   # shared Express middleware
    routes/       # API route definitions
    services/     # business logic
    app.js        # Express application
    server.js     # server entry point
  tests/unit/     # unit tests for services and domain logic
frontend/
  src/pages/      # shared, clinician, and caregiver page sections
  src/components/ # frontend component boundary
  scripts/        # dependency-free build scripts
  tests/unit/     # frontend structure tests
docs/           # implementation backlog and requirements planning
```

## Run locally

1. Install Node.js 20 or newer.
2. Change directory to `frontend` and run `npm run build`.
3. Run `npm test` in `frontend` for frontend structure tests.
4. Change directory to `backend` when you are ready to run the API.
5. Copy `backend/.env.example` to `backend/.env` if you need custom settings.
6. Run `npm test` or `npm run dev` in `backend`.

Available starter endpoints:

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/patients`
- `GET /api/patients/:id`
- `GET /api/flows`
- `GET /api/flows/clinician/patients`
- `POST /api/flows/clinician/patients/:patientId/care-plan`
- `PATCH /api/flows/caregiver/patients/:patientId/intake`

Google OAuth is now available as a starter authentication path. Local OAuth users and hashed session tokens are stored in `backend/data/auth.json`; patient data is still demo-only and in memory. Before production, replace the file-backed auth store with a managed database, add full validation and audit logging, and review the identity/role provisioning model for clinical compliance.
