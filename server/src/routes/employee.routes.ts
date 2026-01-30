import { Router } from 'express';
import {
    getEmployees, getEmployeeById, createEmployee, updateEmployee,
    getProfile, updateProfile, updateAvatar,
    addDependent, deleteDependent,
    addQualification, deleteQualification,
    addExperience, deleteExperience,
    updateBankDetails, updateEmergencyContact,
    addDocument, deleteDocument,
    getOnboardingStats,
    getUpcomingEvents
} from '../controllers/employee.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.get('/me', authenticate, getProfile);
router.put('/me', authenticate, upload.single('avatar'), updateProfile); // Handles both data and file if needed, or separate.
router.put('/me/avatar', authenticate, upload.single('avatar'), updateAvatar);

router.put('/me/bank-details', authenticate, updateBankDetails);
router.put('/me/emergency-contact', authenticate, updateEmergencyContact);

// Sub-resources
router.post('/me/dependents', authenticate, addDependent);
router.delete('/me/dependents/:id', authenticate, deleteDependent);

router.post('/me/qualifications', authenticate, addQualification);
router.delete('/me/qualifications/:id', authenticate, deleteQualification);

router.post('/me/experience', authenticate, addExperience);
router.delete('/me/experience/:id', authenticate, deleteExperience);

router.post('/me/documents', authenticate, upload.single('document'), addDocument);
router.delete('/me/documents/:id', authenticate, deleteDocument);

router.get('/onboarding-stats', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), getOnboardingStats);
router.get('/events', authenticate, getUpcomingEvents);
router.get('/', authenticate, getEmployees);
router.get('/:id', authenticate, getEmployeeById);
router.post('/', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), createEmployee);
router.put('/:id', authenticate, authorize(['SUPER_ADMIN', 'HR_ADMIN']), updateEmployee);

export default router;
