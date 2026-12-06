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


## Private clinician records

Private patient, assessment, and diet-plan writes must remain disabled until an authenticated clinician account and persistent storage are configured.

For Render, configure a Google OAuth web client with this exact authorized redirect URI:

`https://compleat-demo.onrender.com/api/auth/google/callback`

Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (secret), `GOOGLE_REDIRECT_URI`, and an explicit `GOOGLE_CLINICIAN_EMAILS` allowlist in the Render service environment. Keep `GOOGLE_ALLOW_UNLISTED=false`.

The application stores its SQLite file under `COMPLEAT_DATA_DIRECTORY`; on Render this should be set to `/var/data` and backed by a persistent disk mounted at `/var/data`. Set `CLINICAL_WRITES_ENABLED=true` only after the clinician allowlist, paid persistent disk, and application environment have been verified. Never enter real patient information in the public demo.


## Clinical data safety boundary

This deployment is a synthetic-data demo and is not approved for real patient information. Render's free Hobby workspace is not HIPAA-enabled. Render requires a Scale or Enterprise workspace and a signed BAA before processing or storing US PHI; enabling HIPAA does not by itself make the application compliant. Application-level audit logging and other safeguards still need to be implemented and reviewed. Keep `CLINICAL_WRITES_ENABLED=false` until the hosting/compliance requirements and application controls have been assessed.
