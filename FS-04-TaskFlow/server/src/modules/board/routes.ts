import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import * as boardController from './controller';

const router = Router();

router.use(authenticate);

router.get('/project/:projectId', boardController.getByProject);
router.get('/:id', boardController.getOne);
router.post('/:boardId/columns', requireRole('ADMIN'), boardController.addColumn);
router.patch('/columns/:columnId', requireRole('ADMIN'), boardController.updateColumn);
router.delete('/columns/:columnId', requireRole('ADMIN'), boardController.removeColumn);

export default router;

