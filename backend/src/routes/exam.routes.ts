import { Router } from 'express';
import { createExam, getExams, deleteExam, bulkUploadExams } from '../controllers/exam.controller';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
import { requireAdmin } from '../middleware/auth.middleware';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// router.use(ClerkExpressRequireAuth());

router.post('/create', createExam); // add requireAdmin later
router.get('/', getExams);
router.delete('/:id', deleteExam);
router.post('/bulk-upload', upload.single('csv'), bulkUploadExams);

export default router;
