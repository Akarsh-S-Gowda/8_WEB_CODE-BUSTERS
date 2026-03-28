import { Router } from 'express';
import { addInvigilator, updateAvailability, getMyDuties, getAllInvigilators, getInvigilatorDutiesPublic, bulkUploadInvigilators } from '../controllers/invigilator.controller';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// Public routes
router.get('/all', getAllInvigilators);
router.get('/duties-public/:invigilatorId', getInvigilatorDutiesPublic);

// Protected routes
router.post('/add', addInvigilator);
router.put('/availability', ClerkExpressRequireAuth() as any, updateAvailability);
router.get('/my-duties', ClerkExpressRequireAuth() as any, getMyDuties);
router.post('/bulk-upload', upload.single('csv'), bulkUploadInvigilators);

export default router;
