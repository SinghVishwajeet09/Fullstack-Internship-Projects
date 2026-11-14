import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as reportController from './controller';

const router = Router();

router.use(authenticate);

router.get('/project/:projectId', reportController.getProjectMetrics);
router.post('/project/:projectId/generate', reportController.triggerReportJob);

export default router;

