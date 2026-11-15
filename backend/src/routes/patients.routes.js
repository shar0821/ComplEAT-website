import { Router } from 'express';
import { detail, list } from '../controllers/patients.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', requireAuth, list);
router.get('/:id', requireAuth, detail);

export default router;
