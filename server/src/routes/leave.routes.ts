import { Router } from 'express';
import { applyLeave, getMyLeaves, getPendingLeaves, updateLeaveStatus, getLeaveBalance, getCompOffRequests, approveCompOff, getMyCompOffs, getAllLeaves } from '../controllers/leave.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/balance', authenticate, getLeaveBalance);
router.post('/', authenticate, applyLeave);
router.get('/me', authenticate, getMyLeaves);
router.get('/pending', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER']), getPendingLeaves);
router.get('/all', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER']), getAllLeaves);
router.put('/:id/status', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER']), updateLeaveStatus);

// Comp Off Routes
router.get('/compoff/pending', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER']), getCompOffRequests);
router.put('/compoff/:id/approve', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN', 'MANAGER']), approveCompOff);
router.get('/compoff/my-history', authenticate, getMyCompOffs);

export default router;
