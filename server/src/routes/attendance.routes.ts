import express from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { getStatus, clockIn, clockOut, getMonthlySummary, getHistory, getAllAttendance, requestRegularization, getPendingRegularizations, approveRegularization, rejectRegularization } from '../controllers/attendanceController';

const router = express.Router();

router.get('/status', authenticate, getStatus);
router.get('/summary', authenticate, getMonthlySummary);
router.get('/history', authenticate, getHistory);
router.get('/all-history', authenticate, getAllAttendance);
router.post('/clock-in', authenticate, clockIn);
router.post('/clock-out', authenticate, clockOut);

// Regularization Routes
router.post('/regularize', authenticate, requestRegularization);
router.get('/regularization/pending', authenticate, getPendingRegularizations);
router.put('/regularization/:id/approve', authenticate, approveRegularization);
router.put('/regularization/:id/reject', authenticate, rejectRegularization);

export default router;
