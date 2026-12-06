import { Router } from 'express';
import { create, list } from '../controllers/assessments.controller.js';
import { requireAuth, requireClinicalWrites, requireNonDemo, requireRole } from '../middleware/auth.js';

const router = Router();
router.get('/', requireAuth, requireRole('clinician'), list);
router.post('/', requireAuth, requireRole('clinician'), requireNonDemo, requireClinicalWrites, create);

export default router;
