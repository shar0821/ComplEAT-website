import { createDemoSession, authenticateGoogleCode, createGoogleAuthorizationUrl, getSession, newState, removeSession } from '../services/google-auth.service.js';

const stateCookie = 'compleat_oauth_state';
const sessionCookie = 'compleat_session';
const cookieOptions = 'HttpOnly; Path=/; SameSite=Lax';

function readCookie(request, name) {
  return request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

function secureCookieSuffix() {
  return process.env.NODE_ENV === 'production' ? '; Secure' : '';
}

export function status(_request, response) {
  const googleClinicianSignInEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REDIRECT_URI &&
    process.env.GOOGLE_CLINICIAN_EMAILS?.split(',').some((email) => email.trim())
  );
  const persistentPathConfigured = process.env.NODE_ENV !== 'production' || Boolean(process.env.COMPLEAT_DATA_DIRECTORY);
  const clinicalWritesEnabled = process.env.CLINICAL_WRITES_ENABLED === 'true' && persistentPathConfigured;
  return response.json({ googleClinicianSignInEnabled, clinicalWritesEnabled });
}

export function demoLogin(_request, response, next) {
  try {
    const result = createDemoSession();
    if (!result) return response.status(404).json({ error: 'Demo access is not enabled.' });

    response.setHeader('Set-Cookie', `${sessionCookie}=${result.sessionToken}; Max-Age=28800; ${cookieOptions}${secureCookieSuffix()}`);
    return response.json({ user: result.user });
  } catch (error) {
    return next(error);
  }
}

export function googleStart(_request, response, next) {
  try {
    const state = newState();
    response.setHeader('Set-Cookie', `${stateCookie}=${state}; Max-Age=600; ${cookieOptions}${secureCookieSuffix()}`);
    return response.redirect(createGoogleAuthorizationUrl(state));
  } catch (error) {
    return next(error);
  }
}

export async function googleCallback(request, response, next) {
  try {
    const state = readCookie(request, stateCookie);
    if (!state || state !== request.query.state) return response.status(400).json({ error: 'Invalid OAuth state.' });
    if (!request.query.code) return response.status(400).json({ error: 'Google authorization code is missing.' });

    const result = await authenticateGoogleCode(request.query.code);
    response.setHeader('Set-Cookie', `${sessionCookie}=${result.sessionToken}; Max-Age=43200; ${cookieOptions}${secureCookieSuffix()}`);
    return response.redirect(process.env.AUTH_SUCCESS_REDIRECT ?? '/clinician/dashboard/');
  } catch (error) {
    return next(error);
  }
}

export async function session(request, response) {
  const user = await getSession(readCookie(request, sessionCookie));
  if (!user) return response.status(401).json({ error: 'Not authenticated.' });
  return response.json({ user });
}

export async function logout(request, response) {
  await removeSession(readCookie(request, sessionCookie));
  response.setHeader('Set-Cookie', `${sessionCookie}=; Max-Age=0; ${cookieOptions}${secureCookieSuffix()}`);
  return response.status(204).send();
}
