
import express from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../controllers/department.controller';

const router = express.Router();

router.get('/', authenticate, getDepartments);
router.post('/', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), createDepartment);
router.put('/:id', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), updateDepartment);
router.delete('/:id', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), deleteDepartment);

export default router;
