import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from '../../src/services/auth.service.js';

test('placeholder password authentication is disabled', () => {
  assert.equal(authenticate({ email: 'demo.clinician@example.com', password: 'anything' }), null);
});
