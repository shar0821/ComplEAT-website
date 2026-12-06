import { getSession } from '../services/google-auth.service.js';

function sessionToken(request) {
  return request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('compleat_session='))?.slice('compleat_session='.length);
}

export async function requireAuth(request, response, next) {
  try {
    const user = await getSession(sessionToken(request));
    if (!user) return response.status(401).json({ error: 'Authentication required.' });
    request.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireNonDemo(request, response, next) {
  if (request.user?.isDemo) return response.status(403).json({ error: 'Demo access is read-only.' });
  return next();
}

export function requireClinicalWrites(_request, response, next) {
  const persistentPathConfigured = process.env.NODE_ENV !== 'production' || Boolean(process.env.COMPLEAT_DATA_DIRECTORY);
  if (process.env.CLINICAL_WRITES_ENABLED !== 'true' || !persistentPathConfigured) {
    return response.status(503).json({ error: 'Private clinical writing is not enabled. Configure clinician sign-in and persistent storage first.' });
  }
  return next();
}

export function requireRole(...roles) {
  return (request, response, next) => {
    if (!roles.includes(request.user?.role)) return response.status(403).json({ error: 'Insufficient role for this resource.' });
    return next();
  };
}
