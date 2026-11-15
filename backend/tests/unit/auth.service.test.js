import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from '../../src/services/auth.service.js';

test('authenticate returns a user for a complete login request', () => {
  const user = authenticate({ email: 'clinician@example.com', password: 'secret' });
  assert.equal(user.email, 'clinician@example.com');
  assert.ok(user.token);
});

test('authenticate rejects incomplete login requests', () => {
  assert.equal(authenticate({ email: 'clinician@example.com' }), null);
});
