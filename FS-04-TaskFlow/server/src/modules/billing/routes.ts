import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleGuard';
import * as billingController from './controller';

const router = Router();

// Webhook endpoint (doesn't use standard auth middleware)
router.post('/webhook', billingController.webhook);

// Authenticated tenant billing endpoints
router.get('/subscription', authenticate, billingController.getSubscription);
router.post('/checkout', authenticate, requireRole('ADMIN'), billingController.checkout);

export default router;

