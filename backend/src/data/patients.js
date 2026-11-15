import database from './database.js';

function toPatient(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    careType: row.care_type,
    lastReview: row.last_review,
    carePlan: row.care_plan ? JSON.parse(row.care_plan) : null,
    latestIntake: row.latest_intake ? JSON.parse(row.latest_intake) : null
  };
}

export function listPatients() {
  return database.all('SELECT * FROM patients ORDER BY id').map(toPatient);
}

export function findPatientById(id) {
  return toPatient(database.get(`SELECT * FROM patients WHERE id = ${database.string(id)}`));
}

export function updatePatient(id, changes) {
  const patient = findPatientById(id);
  if (!patient) return null;

  const nextPatient = { ...patient, ...changes };
  database.exec(`
    UPDATE patients
    SET care_plan = ${nextPatient.carePlan ? database.string(JSON.stringify(nextPatient.carePlan)) : 'NULL'},
        latest_intake = ${nextPatient.latestIntake ? database.string(JSON.stringify(nextPatient.latestIntake)) : 'NULL'}
    WHERE id = ${database.string(id)}
  `);

  return findPatientById(id);
}
