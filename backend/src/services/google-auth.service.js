import { createHash, randomBytes } from 'node:crypto';
import { createSession, deleteSession, findSession, upsertUser } from '../data/auth-store.js';

const googleAuthorizationEndpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
const googleTokenEndpoint = 'https://oauth2.googleapis.com/token';
const googleUserInfoEndpoint = 'https://openidconnect.googleapis.com/v1/userinfo';

function requiredConfiguration() {
  const missing = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI']
    .filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing Google OAuth configuration: ${missing.join(', ')}`);
}

function configuredEmails(name) {
  return (process.env[name] ?? '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
}

function provisionRole(email) {
  const normalizedEmail = email.toLowerCase();
  if (configuredEmails('GOOGLE_CLINICIAN_EMAILS').includes(normalizedEmail)) return 'clinician';
  if (configuredEmails('GOOGLE_CAREGIVER_EMAILS').includes(normalizedEmail)) return 'caregiver';
  if (process.env.GOOGLE_ALLOW_UNLISTED === 'true') return process.env.GOOGLE_DEFAULT_ROLE ?? 'caregiver';
  return null;
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function createGoogleAuthorizationUrl(state) {
  requiredConfiguration();
  const parameters = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'online',
    prompt: 'select_account'
  });
  return `${googleAuthorizationEndpoint}?${parameters}`;
}

export async function authenticateGoogleCode(code) {
  requiredConfiguration();
  const tokenResponse = await fetch(googleTokenEndpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code'
    })
  });
  if (!tokenResponse.ok) throw new Error('Google authorization code exchange failed.');
  const token = await tokenResponse.json();

  const profileResponse = await fetch(googleUserInfoEndpoint, {
    headers: { authorization: `Bearer ${token.access_token}` }
  });
  if (!profileResponse.ok) throw new Error('Google profile lookup failed.');
  const profile = await profileResponse.json();
  if (!profile.email || profile.email_verified !== true) throw new Error('A verified Google email is required.');

  const role = provisionRole(profile.email);
  if (!role) {
    const error = new Error('This Google account is not provisioned for ComplEAT.');
    error.statusCode = 403;
    throw error;
  }

  const user = await upsertUser({
    id: `google-${profile.sub}`,
    googleSubject: profile.sub,
    email: profile.email,
    name: profile.name ?? profile.email,
    picture: profile.picture ?? null,
    role
  });
  const sessionToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  await createSession({ tokenHash: hashToken(sessionToken), userId: user.id, expiresAt });
  return { sessionToken, user: { id: user.id, email: user.email, name: user.name, picture: user.picture, role: user.role } };
}

export function createDemoSession() {
  if (process.env.DEMO_LOGIN_ENABLED !== 'true') return null;

  const user = upsertUser({
    id: 'demo-clinician',
    googleSubject: 'demo-clinician',
    email: 'demo.clinician@example.com',
    name: 'ComplEAT Demo Clinician',
    picture: null,
    role: 'clinician'
  });
  const sessionToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
  createSession({ tokenHash: hashToken(sessionToken), userId: user.id, expiresAt });

  return {
    sessionToken,
    user: { id: user.id, email: user.email, name: user.name, picture: null, role: user.role, isDemo: true }
  };
}

export async function getSession(sessionToken) {
  if (!sessionToken) return null;
  const result = await findSession(hashToken(sessionToken));
  if (!result) return null;
  return { id: result.id, email: result.email, name: result.name, picture: result.picture, role: result.role, isDemo: result.id === 'demo-clinician' };
}

export async function removeSession(sessionToken) {
  if (sessionToken) await deleteSession(hashToken(sessionToken));
}

export function newState() {
  return randomBytes(32).toString('hex');
}
