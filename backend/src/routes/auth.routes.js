import { Router } from 'express';
import { demoLogin, googleCallback, googleStart, logout, session, status } from '../controllers/auth.controller.js';

const router = Router();
router.get('/status', status);
router.post('/demo', demoLogin);
router.get('/google/start', googleStart);
router.get('/google/callback', googleCallback);
router.get('/session', session);
router.post('/logout', logout);

export default router;
