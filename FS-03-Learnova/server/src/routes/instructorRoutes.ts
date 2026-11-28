import { Router } from 'express';
import { getInstructorAnalytics } from '../controllers/instructorController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/analytics', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), getInstructorAnalytics);

export default router;
