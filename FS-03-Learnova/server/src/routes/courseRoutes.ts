import { Router } from 'express';
import {
  getAllCourses,
  getCourseBySlug,
  createCourse,
  updateCourse,
  getInstructorCourses,
} from '../controllers/courseController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getAllCourses);
router.get('/slug/:slug', getCourseBySlug);
router.get('/instructor/mine', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), getInstructorCourses);
router.post('/', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), createCourse);
router.put('/:id', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), updateCourse);

export default router;
