# ComplEAT API and demo account

The API serves the built static website and its demo endpoints. Demo sign-in is available only when `DEMO_LOGIN_ENABLED=true` is set in the environment. It creates a shared, read-only clinician session for `demo.clinician@example.com`; no password is used or stored.

All patient records shown in this deployment are synthetic examples. Do not enter real patient information. The starter SQLite database uses the system `sqlite3` command and is intended for local/demo use. On Render's free service, the filesystem is temporary, so demo changes and sessions reset after restarts or spin-downs.

## Run locally

1. Install Node.js 20 or newer and the `sqlite3` command-line tool.
2. Run `npm run build` in `frontend`.
3. Run `npm install` in `backend`.
4. Set `DEMO_LOGIN_ENABLED=true` in `backend/.env` only when you want the public demo sign-in enabled.
5. Run `npm start` in `backend` and open `http://localhost:3000/`.

The Dockerfile installs SQLite, builds the frontend, and runs the API and website together on Render.

Available routes include `GET /api/health`, `POST /api/auth/demo`, `GET /api/auth/session`, `GET /api/patients`, and clinician/caregiver flow endpoints. Demo sessions can read clinician data but cannot change care plans or intake records.
