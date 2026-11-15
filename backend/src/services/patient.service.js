import { findPatientById, listPatients } from '../data/patients.js';

export function getPatients() {
  return listPatients();
}

export function getPatient(id) {
  return findPatientById(id) || null;
}
