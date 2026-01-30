
import express from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { getDesignations, createDesignation, updateDesignation, deleteDesignation } from '../controllers/designation.controller';

const router = express.Router();

router.get('/', authenticate, getDesignations);
router.post('/', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), createDesignation);
router.put('/:id', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), updateDesignation);
router.delete('/:id', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), deleteDesignation);

export default router;
