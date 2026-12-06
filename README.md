# ComplEAT Clinical Nutrition Platform

ComplEAT is a static HTML prototype with a Node.js/Express API. The pages are built from `frontend/src/pages/`; the API and synthetic patient records live under `backend/`.

## Run locally

Install Node.js 20 or newer and the `sqlite3` command-line tool. Build the frontend with `npm run build` from `frontend/`, then run `npm install` and `npm start` from `backend/`. Open `http://localhost:3000/`.

Set `DEMO_LOGIN_ENABLED=true` in `backend/.env` to enable the shared public demo clinician account. It opens a read-only session for `demo.clinician@example.com` without a password. All visible patient profiles are synthetic examples; never enter real patient information.

The root `Dockerfile` builds and serves both parts together. Render free services sleep when idle and use temporary local storage, so demo sessions and changes may reset after a restart or spin-down.

This prototype is not configured for production clinical use. It still needs a supported persistent database, production identity provisioning, audit logging, input validation, and a clinical privacy/security review before it can handle real patient data.
