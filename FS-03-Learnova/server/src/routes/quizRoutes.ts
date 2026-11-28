import { Router } from 'express';
import { submitQuiz } from '../controllers/quizController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/:quizId/submit', authenticate, submitQuiz);

export default router;
