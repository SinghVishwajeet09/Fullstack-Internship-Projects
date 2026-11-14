import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import { createWorkspaceSchema, updateWorkspaceSchema } from './validation';
import * as workspaceController from './controller';

const router = Router();

router.use(authenticate);

router.get('/', workspaceController.getAll);
router.get('/:id', workspaceController.getOne);
router.post('/', requireRole('ADMIN'), validate(createWorkspaceSchema), workspaceController.create);
router.patch('/:id', requireRole('ADMIN'), validate(updateWorkspaceSchema), workspaceController.update);
router.delete('/:id', requireRole('OWNER'), workspaceController.remove);

export default router;

