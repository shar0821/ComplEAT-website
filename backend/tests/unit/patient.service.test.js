import test from 'node:test';
import assert from 'node:assert/strict';
import { getPatient, getPatients } from '../../src/services/patient.service.js';

test('getPatients returns the demo patient list', () => {
  assert.ok(getPatients().length > 0);
});

test('getPatient returns null for an unknown id', () => {
  assert.equal(getPatient('missing-patient'), null);
});
