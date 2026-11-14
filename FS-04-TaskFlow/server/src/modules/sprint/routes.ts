import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import { createSprintSchema, updateSprintSchema } from './validation';
import * as sprintController from './controller';

const router = Router();

router.use(authenticate);

router.get('/project/:projectId', sprintController.getByProject);
router.get('/:id', sprintController.getOne);
router.post('/', requireRole('MEMBER'), validate(createSprintSchema), sprintController.create);
router.patch('/:id', requireRole('MEMBER'), validate(updateSprintSchema), sprintController.update);
router.delete('/:id', requireRole('ADMIN'), sprintController.remove);

export default router;

