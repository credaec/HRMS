
import express from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { getMySalaryStructure, getMyPayrollHistory, getPayrollStats } from '../controllers/payroll.controller';

const router = express.Router();

router.get('/my-structure', authenticate, getMySalaryStructure);
router.get('/my-history', authenticate, getMyPayrollHistory);
router.get('/stats', authenticate, getPayrollStats);

export default router;
