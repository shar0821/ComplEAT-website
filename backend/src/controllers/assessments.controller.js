import {
  createClinicalAssessment,
  listClinicalAssessments
} from '../data/clinical-records.js';

const allowedTypes = new Set(['Initial assessment', 'Follow-up', 'Nutrition screening']);

function shortText(value, limit) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

export function list(request, response) {
  if (request.user.isDemo) return response.json({ assessments: [] });
  const patientId = shortText(request.query.patientId, 100);
  return response.json({ assessments: listClinicalAssessments(request.user.id, patientId || undefined) });
}

export function create(request, response) {
  const patientId = shortText(request.body?.patientId, 100);
  const assessmentType = shortText(request.body?.assessmentType, 40);
  const title = shortText(request.body?.title, 120);
  const note = shortText(request.body?.note, 8000);

  if (!patientId || !allowedTypes.has(assessmentType) || !title || !note) {
    return response.status(400).json({ error: 'Choose a patient and assessment type, and complete the title and clinician note.' });
  }

  const assessment = createClinicalAssessment({ patientId, assessmentType, title, note }, request.user.id);
  if (!assessment) return response.status(404).json({ error: 'Patient not found in your private records.' });
  return response.status(201).json({ assessment });
}
