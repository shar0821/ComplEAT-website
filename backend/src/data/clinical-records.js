import { randomUUID } from 'node:crypto';
import database from './database.js';

function toPatient(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    age: Number(row.age),
    sex: row.sex,
    primaryConcern: row.primary_concern,
    caregiverName: row.caregiver_name,
    caregiverRelation: row.caregiver_relation,
    careType: row.care_type,
    status: row.status,
    createdAt: row.created_at
  };
}

function toAssessment(row) {
  if (!row) return null;
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    assessmentType: row.assessment_type,
    title: row.title,
    note: row.note,
    status: row.status,
    createdAt: row.created_at
  };
}

function toDietPlan(row) {
  if (!row) return null;
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    title: row.title,
    details: JSON.parse(row.details_json),
    status: row.status,
    createdAt: row.created_at
  };
}

export function listClinicalPatients(ownerId) {
  return database.all(`
    SELECT * FROM clinical_patients
    WHERE owner_user_id = ${database.string(ownerId)}
    ORDER BY created_at DESC
  `).map(toPatient);
}

export function findClinicalPatient(id, ownerId) {
  return toPatient(database.get(`
    SELECT * FROM clinical_patients
    WHERE id = ${database.string(id)} AND owner_user_id = ${database.string(ownerId)}
  `));
}

export function createClinicalPatient(input, ownerId) {
  const id = `patient-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  database.exec(`
    INSERT INTO clinical_patients
      (id, owner_user_id, name, age, sex, primary_concern, caregiver_name, caregiver_relation, care_type, created_at)
    VALUES (
      ${database.string(id)}, ${database.string(ownerId)}, ${database.string(input.name)},
      ${Number(input.age)}, ${database.string(input.sex)}, ${database.string(input.primaryConcern)},
      ${input.caregiverName ? database.string(input.caregiverName) : 'NULL'},
      ${input.caregiverRelation ? database.string(input.caregiverRelation) : 'NULL'},
      ${database.string(input.careType)}, ${database.string(createdAt)}
    )
  `);
  return findClinicalPatient(id, ownerId);
}

export function listClinicalAssessments(ownerId, patientId) {
  const patientFilter = patientId ? ` AND a.patient_id = ${database.string(patientId)}` : '';
  return database.all(`
    SELECT a.*, p.name AS patient_name
    FROM clinical_assessments a
    JOIN clinical_patients p ON p.id = a.patient_id
    WHERE a.owner_user_id = ${database.string(ownerId)}
      AND p.owner_user_id = ${database.string(ownerId)}${patientFilter}
    ORDER BY a.created_at DESC
  `).map(toAssessment);
}

export function createClinicalAssessment(input, ownerId) {
  if (!findClinicalPatient(input.patientId, ownerId)) return null;
  const id = `assessment-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  database.exec(`
    INSERT INTO clinical_assessments
      (id, owner_user_id, patient_id, assessment_type, title, note, status, created_at)
    VALUES (
      ${database.string(id)}, ${database.string(ownerId)}, ${database.string(input.patientId)},
      ${database.string(input.assessmentType)}, ${database.string(input.title)},
      ${database.string(input.note)}, 'draft', ${database.string(createdAt)}
    )
  `);
  return listClinicalAssessments(ownerId, input.patientId).find((entry) => entry.id === id) ?? null;
}

export function listClinicalDietPlans(ownerId, patientId) {
  const patientFilter = patientId ? ` AND d.patient_id = ${database.string(patientId)}` : '';
  return database.all(`
    SELECT d.*, p.name AS patient_name
    FROM clinical_diet_plans d
    JOIN clinical_patients p ON p.id = d.patient_id
    WHERE d.owner_user_id = ${database.string(ownerId)}
      AND p.owner_user_id = ${database.string(ownerId)}${patientFilter}
    ORDER BY d.created_at DESC
  `).map(toDietPlan);
}

export function createClinicalDietPlan(input, ownerId) {
  if (!findClinicalPatient(input.patientId, ownerId)) return null;
  const id = `diet-plan-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  database.exec(`
    INSERT INTO clinical_diet_plans
      (id, owner_user_id, patient_id, title, details_json, status, created_at)
    VALUES (
      ${database.string(id)}, ${database.string(ownerId)}, ${database.string(input.patientId)},
      ${database.string(input.title)}, ${database.string(JSON.stringify(input.details))},
      'draft', ${database.string(createdAt)}
    )
  `);
  return listClinicalDietPlans(ownerId, input.patientId).find((entry) => entry.id === id) ?? null;
}
