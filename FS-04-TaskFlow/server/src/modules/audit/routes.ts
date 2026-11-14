import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as auditController from './controller';

const router = Router();

router.use(authenticate);

router.get('/recent', auditController.getRecent);
router.get('/:entityType/:entityId', auditController.getByEntity);

export default router;

