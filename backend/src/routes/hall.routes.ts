import { Router } from 'express';
import { createHall, getHalls, bulkUploadHalls } from '../controllers/hall.controller';
import { requireAdmin } from '../middleware/auth.middleware';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// router.use(requireAdmin);

router.post('/create', createHall);
router.get('/', getHalls);
router.post('/bulk-upload', upload.single('csv'), bulkUploadHalls);

export default router;
