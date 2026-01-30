import { Router } from 'express';
import { login, register, logout, getProfile, verifyPassword } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/verify-password', authenticate, verifyPassword);
router.get('/me', authenticate, getProfile);

export default router;
