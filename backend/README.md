# ComplEAT REST API

This is a standalone backend package for the static website exports in the parent project.

## Run locally

From this directory:

```text
npm install
npm run dev
npm test
```

The API exposes health, authentication, patient, clinician, and caregiver flow endpoints. A SQLite database is created at `data/compleat.db` on first start. It stores demo patients, care plans, intake updates, Google OAuth users, and hashed session tokens. The database file is ignored by Git.

## Google OAuth setup

1. Create a Google OAuth web client in Google Cloud Console.
2. Add `http://localhost:3000/api/auth/google/callback` as an authorized redirect URI.
3. Copy `.env.example` to `.env` and set the client ID and secret.
4. Add approved emails to `GOOGLE_CLINICIAN_EMAILS` or `GOOGLE_CAREGIVER_EMAILS`.
5. Start the API and open `GET /api/auth/google/start`.

The implementation stores the Google subject, verified email, display profile, assigned role, and hashed local session token. It never stores the Google client secret or a Google password in the local database.

This first version uses the system `sqlite3` CLI, so SQLite must be available on the deployment host. Before production, move to a managed database or a supported Node SQLite driver, add migrations, encrypted backups, audit logging, and a reviewed clinical data-retention policy.
