import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import { enforcePlanLimit } from '../billing/middleware';
import { createProjectSchema, updateProjectSchema } from './validation';
import * as projectController from './controller';

const router = Router();

router.use(authenticate);

router.get('/', projectController.getAll);
router.get('/:id', projectController.getOne);
router.post(
  '/',
  requireRole('MEMBER'),
  enforcePlanLimit('projects'),
  validate(createProjectSchema),
  projectController.create
);
router.patch('/:id', requireRole('MEMBER'), validate(updateProjectSchema), projectController.update);
router.delete('/:id', requireRole('ADMIN'), projectController.remove);

export default router;

