import { FLOWS, getFlows } from '../config/flows.js';
import { createCarePlan, getCarePatients, updatePatientIntake } from '../services/care.service.js';

export function listFlows(_request, response) {
  return response.json({ flows: getFlows() });
}

export function listClinicianPatients(_request, response) {
  return response.json({ flow: FLOWS.clinician.id, patients: getCarePatients() });
}

export function saveCarePlan(request, response) {
  const patient = createCarePlan(request.params.patientId, request.body);
  if (!patient) return response.status(404).json({ error: 'Patient not found.' });

  return response.json({ flow: FLOWS.clinician.id, patient });
}

export function saveCaregiverIntake(request, response) {
  const patient = updatePatientIntake(request.params.patientId, request.body);
  if (!patient) return response.status(404).json({ error: 'Patient not found.' });

  return response.json({ flow: FLOWS.caregiver.id, patient });
}
