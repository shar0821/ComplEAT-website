import {
  createClinicalDietPlan,
  listClinicalDietPlans
} from '../data/clinical-records.js';

function shortText(value, limit) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function planDetails(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = ['clinicalGoals', 'mealStructure', 'foodsToConsider', 'foodsToAvoid', 'monitoringNotes'];
  const details = Object.fromEntries(keys.map((key) => [key, shortText(value[key], 1500)]));
  if (!Object.values(details).some(Boolean)) return null;
  return details;
}

export function list(request, response) {
  if (request.user.isDemo) return response.json({ dietPlans: [] });
  const patientId = shortText(request.query.patientId, 100);
  return response.json({ dietPlans: listClinicalDietPlans(request.user.id, patientId || undefined) });
}

export function create(request, response) {
  const patientId = shortText(request.body?.patientId, 100);
  const title = shortText(request.body?.title, 120);
  const details = planDetails(request.body?.details);

  if (!patientId || !title || !details) {
    return response.status(400).json({ error: 'Choose a patient, provide a plan title, and enter at least one clinician-authored plan detail.' });
  }

  const dietPlan = createClinicalDietPlan({ patientId, title, details }, request.user.id);
  if (!dietPlan) return response.status(404).json({ error: 'Patient not found in your private records.' });
  return response.status(201).json({ dietPlan });
}
