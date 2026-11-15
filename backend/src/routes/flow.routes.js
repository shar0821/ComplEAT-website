import { Router } from 'express';
import {
  listClinicianPatients,
  listFlows,
  saveCaregiverIntake,
  saveCarePlan
} from '../controllers/flow.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.get('/', listFlows);
router.get('/clinician/patients', requireAuth, requireRole('clinician'), listClinicianPatients);
router.post('/clinician/patients/:patientId/care-plan', requireAuth, requireRole('clinician'), saveCarePlan);
router.patch('/caregiver/patients/:patientId/intake', requireAuth, requireRole('caregiver'), saveCaregiverIntake);

export default router;
