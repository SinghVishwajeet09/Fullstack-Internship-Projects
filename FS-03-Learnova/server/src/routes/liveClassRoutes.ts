import { Router } from 'express';
import {
  getLiveClasses,
  getLiveClassById,
  createLiveClass,
  joinLiveClass,
  sendChatMessage,
} from '../controllers/liveClassController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getLiveClasses);
router.get('/:id', authenticate, getLiveClassById);
router.post('/', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), createLiveClass);
router.post('/:id/join', authenticate, joinLiveClass);
router.post('/:id/messages', authenticate, sendChatMessage);

export default router;
