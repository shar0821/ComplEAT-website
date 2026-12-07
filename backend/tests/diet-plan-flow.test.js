import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { after, test } from 'node:test';

const dataDirectory = mkdtempSync(path.join(tmpdir(), 'compleat-diet-plan-flow-'));
process.env.NODE_ENV = 'test';
process.env.COMPLEAT_DATA_DIRECTORY = dataDirectory;
process.env.CLINICAL_WRITES_ENABLED = 'true';
process.env.DEMO_LOGIN_ENABLED = 'true';

const [{ default: app }, authStore] = await Promise.all([
  import('../src/app.js'),
  import('../src/data/auth-store.js')
]);

after(() => {
  rmSync(dataDirectory, { recursive: true, force: true });
});

function createClinicianSession(label) {
  const user = authStore.upsertUser({
    id: 'diet-plan-test-' + label,
    googleSubject: 'diet-plan-google-' + label,
    email: label + '@example.test',
    name: 'Diet Plan Test ' + label,
    picture: null,
    role: 'clinician'
  });
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  authStore.createSession({
    tokenHash,
    userId: user.id,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
  });
  return token;
}

test('private clinician can create a patient and save, list, and isolate a diet-plan draft', async () => {
  const ownerToken = createClinicianSession('owner');
  const otherClinicianToken = createClinicianSession('other');
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const baseUrl = 'http://127.0.0.1:' + address.port;

  async function api(pathname, token, { method = 'GET', body } = {}) {
    return fetch(baseUrl + pathname, {
      method,
      headers: {
        cookie: token ? 'compleat_session=' + token : '',
        ...(body ? { 'content-type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
  }

  try {
    const patientResponse = await api('/api/patients', ownerToken, {
      method: 'POST',
      body: {
        name: 'Synthetic Workflow Patient',
        age: 35,
        sex: 'Female',
        primaryConcern: 'Synthetic test concern',
        careType: 'Out-patient Care'
      }
    });
    assert.equal(patientResponse.status, 201);
    const { patient } = await patientResponse.json();
    assert.ok(patient.id);

    const draftInput = {
      patientId: patient.id,
      title: 'Initial nutrition plan draft',
      details: {
        clinicalGoals: 'Synthetic goal for workflow testing',
        mealStructure: 'Three meals and two snacks',
        foodsToConsider: 'Foods selected by the clinician',
        foodsToAvoid: '',
        monitoringNotes: 'Review intake at the next visit'
      }
    };
    const createResponse = await api('/api/diet-plans', ownerToken, {
      method: 'POST',
      body: draftInput
    });
    assert.equal(createResponse.status, 201);
    const { dietPlan } = await createResponse.json();
    assert.equal(dietPlan.patientId, patient.id);
    assert.equal(dietPlan.patientName, patient.name);
    assert.equal(dietPlan.status, 'draft');
    assert.deepEqual(dietPlan.details, draftInput.details);

    const listResponse = await api('/api/diet-plans?patientId=' + encodeURIComponent(patient.id), ownerToken);
    assert.equal(listResponse.status, 200);
    const listed = await listResponse.json();
    assert.equal(listed.dietPlans.length, 1);
    assert.equal(listed.dietPlans[0].id, dietPlan.id);

    const otherClinicianResponse = await api('/api/diet-plans?patientId=' + encodeURIComponent(patient.id), otherClinicianToken);
    assert.equal(otherClinicianResponse.status, 200);
    assert.deepEqual((await otherClinicianResponse.json()).dietPlans, []);

    const demoResponse = await api('/api/auth/demo', null, { method: 'POST' });
    assert.equal(demoResponse.status, 200);
    const demoCookie = demoResponse.headers.get('set-cookie')?.split(';')[0];
    assert.ok(demoCookie);
    const demoWriteResponse = await fetch(baseUrl + '/api/diet-plans', {
      method: 'POST',
      headers: { cookie: demoCookie, 'content-type': 'application/json' },
      body: JSON.stringify(draftInput)
    });
    assert.equal(demoWriteResponse.status, 403);
    assert.equal((await demoWriteResponse.json()).error, 'Demo access is read-only.');
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
