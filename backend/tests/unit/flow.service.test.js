import test from 'node:test';
import assert from 'node:assert/strict';
import { getFlows } from '../../src/config/flows.js';
import { createCarePlan, updatePatientIntake } from '../../src/services/care.service.js';

test('the two supported product flows are available', () => {
  assert.deepEqual(getFlows().map((flow) => flow.id), ['clinician', 'caregiver']);
});

test('a clinician can save a care plan', () => {
  const patient = createCarePlan('pt-001', { calories: 1800 });
  assert.deepEqual(patient.carePlan, { calories: 1800 });
});

test('a caregiver can update intake', () => {
  const patient = updatePatientIntake('pt-001', { meal: 'Breakfast' });
  assert.equal(patient.latestIntake.meal, 'Breakfast');
  assert.ok(patient.latestIntake.updatedAt);
});
