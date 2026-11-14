import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createCommentSchema } from './validation';
import * as commentController from './controller';

const router = Router();

router.use(authenticate);

router.get('/issue/:issueId', commentController.getByIssue);
router.post('/issue/:issueId', validate(createCommentSchema), commentController.create);
router.delete('/:commentId', commentController.remove);

export default router;

