import { Router } from 'express';
import { getAdminStats, getAllUsers, toggleUserApproval } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate, authorize([Role.ADMIN]));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/approve', toggleUserApproval);

export default router;
