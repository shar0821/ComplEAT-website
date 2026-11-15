import { findPatientById, listPatients, updatePatient } from '../data/patients.js';

export function getCarePatients() {
  return listPatients();
}

export function createCarePlan(patientId, carePlan) {
  if (!findPatientById(patientId)) return null;
  return updatePatient(patientId, { carePlan });
}

export function updatePatientIntake(patientId, intakeUpdate) {
  const patient = findPatientById(patientId);
  if (!patient) return null;

  return updatePatient(patientId, {
    latestIntake: {
      ...patient.latestIntake,
      ...intakeUpdate,
      updatedAt: new Date().toISOString()
    }
  });
}
