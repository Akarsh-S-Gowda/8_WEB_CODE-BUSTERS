import { Router } from 'express';
import { triggerAllocation, getSeatingChart, validateAllocationRules } from '../controllers/allocation.controller';

const router = Router();

router.post('/trigger/:examId', triggerAllocation);
router.get('/seating-chart/:examId', getSeatingChart);
router.get('/validate/:examId', validateAllocationRules);

export default router;
