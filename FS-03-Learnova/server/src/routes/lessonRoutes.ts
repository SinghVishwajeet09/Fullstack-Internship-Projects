import { Router } from 'express';
import { getLesson, updateLessonProgress } from '../controllers/lessonController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/:id', authenticate, getLesson);
router.post('/:id/progress', authenticate, updateLessonProgress);

export default router;
