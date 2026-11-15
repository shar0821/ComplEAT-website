export function authenticate({ email, password, role = 'clinician' } = {}) {
  if (!email || !password) return null;

  return {
    id: 'usr-demo',
    email,
    role,
    token: `demo-token-${role}`
  };
}
