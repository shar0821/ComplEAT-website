import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('frontend page sections are present', async () => {
  const sections = [
    'src/pages/shared/login/index.html',
    'src/pages/clinician/dashboard/index.html',
    'src/pages/clinician/patients/index.html',
    'src/pages/clinician/patient-profile/index.html'
  ];

  for (const section of sections) {
    await assert.doesNotReject(access(path.join(frontendRoot, section)));
  }
});
