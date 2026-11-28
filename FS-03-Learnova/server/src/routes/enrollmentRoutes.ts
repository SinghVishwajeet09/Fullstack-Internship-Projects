import { Router } from 'express';
import { enrollCourse, getMyEnrollments } from '../controllers/enrollmentController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, enrollCourse);
router.get('/my', authenticate, getMyEnrollments);

export default router;
