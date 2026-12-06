import { Router } from 'express';
import { create, detail, list } from '../controllers/patients.controller.js';
import { requireAuth, requireClinicalWrites, requireNonDemo, requireRole } from '../middleware/auth.js';

const router = Router();
router.get('/', requireAuth, list);
router.get('/:id', requireAuth, requireRole('clinician'), detail);
router.post('/', requireAuth, requireRole('clinician'), requireNonDemo, requireClinicalWrites, create);

export default router;
