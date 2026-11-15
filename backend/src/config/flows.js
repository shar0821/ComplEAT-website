export const FLOWS = {
  clinician: {
    id: 'clinician',
    label: 'Doctor / Clinician',
    purpose: 'Review patients, assess nutrition, and manage care plans.',
    capabilities: ['view-patients', 'create-care-plan', 'review-intake', 'view-reports']
  },
  caregiver: {
    id: 'caregiver',
    label: 'User / Caregiver',
    purpose: 'Update patient intake and follow the assigned care plan.',
    capabilities: ['view-care-plan', 'update-intake', 'track-meals', 'view-guidance']
  }
};

export function getFlows() {
  return Object.values(FLOWS);
}
