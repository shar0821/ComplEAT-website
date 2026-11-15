import { getPatient, getPatients } from '../services/patient.service.js';

export function list(_request, response) {
  return response.json({ patients: getPatients() });
}

export function detail(request, response) {
  const patient = getPatient(request.params.id);
  if (!patient) return response.status(404).json({ error: 'Patient not found.' });

  return response.json({ patient });
}
