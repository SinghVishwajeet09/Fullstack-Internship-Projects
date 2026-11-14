import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import { validate } from '../../middleware/validate';
import { createWebhookSchema } from './validation';
import * as webhookController from './controller';

const router = Router();

router.use(authenticate);

router.get('/', webhookController.getAll);
router.post('/', requireRole('ADMIN'), validate(createWebhookSchema), webhookController.create);
router.post('/:id/test', requireRole('ADMIN'), webhookController.testWebhook);
router.delete('/:id', requireRole('ADMIN'), webhookController.remove);

export default router;

