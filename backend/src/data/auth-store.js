import database from './database.js';

export function upsertUser(user) {
  const now = new Date().toISOString();
  database.exec(`
    INSERT INTO users (id, google_subject, email, name, picture, role, created_at, updated_at)
    VALUES (${database.string(user.id)}, ${database.string(user.googleSubject)}, ${database.string(user.email)}, ${database.string(user.name)}, ${user.picture ? database.string(user.picture) : 'NULL'}, ${database.string(user.role)}, ${database.string(now)}, ${database.string(now)})
    ON CONFLICT(google_subject) DO UPDATE SET
      email = excluded.email, name = excluded.name, picture = excluded.picture,
      role = excluded.role, updated_at = excluded.updated_at
  `);
  return database.get(`SELECT id, google_subject AS googleSubject, email, name, picture, role FROM users WHERE google_subject = ${database.string(user.googleSubject)}`);
}

export function createSession(session) {
  database.exec(`DELETE FROM sessions WHERE expires_at <= ${database.string(new Date().toISOString())}`);
  database.exec(`INSERT OR REPLACE INTO sessions (token_hash, user_id, expires_at) VALUES (${database.string(session.tokenHash)}, ${database.string(session.userId)}, ${database.string(session.expiresAt)})`);
}

export function findSession(tokenHash) {
  return database.get(`
    SELECT s.token_hash AS tokenHash, s.user_id AS userId, s.expires_at AS expiresAt,
           u.id, u.email, u.name, u.picture, u.role
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${database.string(tokenHash)} AND s.expires_at > ${database.string(new Date().toISOString())}
  `) ?? null;
}

export function deleteSession(tokenHash) {
  database.exec(`DELETE FROM sessions WHERE token_hash = ${database.string(tokenHash)}`);
}
