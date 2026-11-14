import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import { createIssueSchema, updateIssueSchema, moveIssueSchema } from './validation';
import * as issueController from './controller';

const router = Router();

router.use(authenticate);

router.get('/project/:projectId', issueController.getByProject);
router.get('/:id', issueController.getOne);
router.post('/', requireRole('MEMBER'), validate(createIssueSchema), issueController.create);
router.patch('/:id', requireRole('MEMBER'), validate(updateIssueSchema), issueController.update);
router.patch('/:id/move', requireRole('MEMBER'), validate(moveIssueSchema), issueController.move);
router.delete('/:id', requireRole('MEMBER'), issueController.remove);

export default router;

