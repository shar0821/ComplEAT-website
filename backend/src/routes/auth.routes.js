import { Router } from 'express';
import { googleCallback, googleStart, login, logout, session } from '../controllers/auth.controller.js';

const router = Router();
router.post('/login', login);
router.get('/google/start', googleStart);
router.get('/google/callback', googleCallback);
router.get('/session', session);
router.post('/logout', logout);

export default router;
