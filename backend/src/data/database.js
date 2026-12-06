import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultDataDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');
const dataDirectory = path.resolve(process.env.COMPLEAT_DATA_DIRECTORY || defaultDataDirectory);
const databaseFile = path.join(dataDirectory, 'compleat.db');

mkdirSync(dataDirectory, { recursive: true });

function runSql(sql, json = false) {
  const args = json ? ['-json', databaseFile, sql] : [databaseFile, sql];
  const result = spawnSync('sqlite3', args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'SQLite command failed.');
  return result.stdout.trim();
}

function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

const database = {
  exec(sql) {
    runSql(sql);
  },
  all(sql) {
    const output = runSql(sql, true);
    return output ? JSON.parse(output) : [];
  },
  get(sql) {
    return this.all(sql)[0] ?? undefined;
  },
  string: sqlString
};

database.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    care_type TEXT NOT NULL,
    last_review TEXT NOT NULL,
    care_plan TEXT,
    latest_intake TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    google_subject TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    picture TEXT,
    role TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS clinical_patients (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    sex TEXT NOT NULL,
    primary_concern TEXT NOT NULL,
    caregiver_name TEXT,
    caregiver_relation TEXT,
    care_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS clinical_assessments (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL,
    patient_id TEXT NOT NULL,
    assessment_type TEXT NOT NULL,
    title TEXT NOT NULL,
    note TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS clinical_diet_plans (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL,
    patient_id TEXT NOT NULL,
    title TEXT NOT NULL,
    details_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL
  );
`);

database.exec(`
  INSERT OR IGNORE INTO patients (id, name, status, care_type, last_review)
  VALUES ('pt-001', 'Demo Patient 01', 'active', 'In-patient', '2025-01-15'),
         ('pt-002', 'Demo Patient 02', 'active', 'Day-care', '2025-01-14');
`);

export default database;
