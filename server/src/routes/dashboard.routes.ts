import { Router } from 'express';
import { getDashboardStats, getCompanyDailyStats } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/stats', authenticate, getDashboardStats);
router.get('/company-stats', authenticate, getCompanyDailyStats);

export default router;
