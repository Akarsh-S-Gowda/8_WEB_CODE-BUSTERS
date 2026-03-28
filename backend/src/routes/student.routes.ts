import { Router } from 'express';
import { bulkUploadStudents, getMyExams, getStudents } from '../controllers/student.controller';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// router.post('/bulk-upload', requireAdmin, upload.single('csv'), bulkUploadStudents);
router.post('/bulk-upload', upload.single('csv'), bulkUploadStudents);
router.get('/my-exams', getMyExams); // requireAuth
router.get('/', getStudents);

export default router;
