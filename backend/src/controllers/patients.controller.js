import { getPatient, getPatients } from '../services/patient.service.js';
import { createClinicalPatient, findClinicalPatient, listClinicalPatients } from '../data/clinical-records.js';

const allowedSex = new Set(['Female', 'Male', 'Other', 'Prefer not to say']);
const allowedCareTypes = new Set(['Out-patient Care', 'In-patient', 'Day-care', 'Pediatric Ward', 'Renal Day-Care', 'Post-Operative Recovery']);

function text(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function suggestionTemplate(patient) {
  return [
    `Patient: ${patient.name} · Age: ${patient.age} · Sex: ${patient.sex}`,
    `Primary concern recorded by clinician: ${patient.primaryConcern}`,
    '',
    'CLINICIAN REVIEW NOTE TEMPLATE',
    'Assessment context:',
    '- Relevant history:',
    '- Dietary intake and preferences:',
    '- Measurements and trends:',
    '- Allergies or intolerances:',
    '',
    'Clinician assessment:',
    '- Nutrition priorities:',
    '- Goals selected by clinician:',
    '- Follow-up and monitoring:',
    '',
    'Complete and review this draft before saving or sharing.'
  ].join('\n');
}

export function list(request, response) {
  if (request.user.isDemo) return response.json({ patients: getPatients() });
  return response.json({ patients: listClinicalPatients(request.user.id) });
}

export function detail(request, response) {
  const patient = request.user.isDemo
    ? getPatient(request.params.id)
    : findClinicalPatient(request.params.id, request.user.id);
  if (!patient) return response.status(404).json({ error: 'Patient not found.' });
  return response.json({ patient });
}

export function create(request, response) {
  const name = text(request.body?.name, 120);
  const caregiverName = text(request.body?.caregiverName, 120);
  const caregiverRelation = text(request.body?.caregiverRelation, 60);
  const primaryConcern = text(request.body?.primaryConcern, 240);
  const age = Number(request.body?.age);
  const sex = text(request.body?.sex, 30);
  const careType = text(request.body?.careType, 60);

  if (!name || !primaryConcern || !Number.isInteger(age) || age < 0 || age > 120 ||
      !allowedSex.has(sex) || !allowedCareTypes.has(careType)) {
    return response.status(400).json({ error: 'Provide a name, age from 0 to 120, supported sex value, primary concern, and care type.' });
  }

  const patient = createClinicalPatient({
    name, age, sex, primaryConcern, caregiverName, caregiverRelation, careType
  }, request.user.id);
  return response.status(201).json({ patient, noteTemplate: suggestionTemplate(patient) });
}
