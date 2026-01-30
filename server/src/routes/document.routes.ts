import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { uploadDocument, getDocuments, deleteDocument } from '../controllers/document.controller';
import { authenticate } from '../middleware/auth.middleware';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });
const router = Router();

router.post('/', authenticate, upload.single('file'), uploadDocument);
router.get('/:employeeId', authenticate, getDocuments);
router.delete('/:id', authenticate, deleteDocument);

export default router;
