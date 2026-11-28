import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { paymentService } from '../services/paymentService';

export const enrollCourse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { courseId } = req.body;
    if (!courseId) {
      res.status(400).json({ success: false, message: 'courseId is required' });
      return;
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: req.user.userId,
          courseId,
        },
      },
    });

    if (existing) {
      res.status(409).json({ success: false, message: 'Already enrolled in this course', enrollment: existing });
      return;
    }

    // Process payment record if course has price
    const priceNumber = Number(course.price);
    const platformFee = priceNumber * 0.15; // 15% platform commission
    const netAmount = priceNumber - platformFee;

    const paymentResult = await paymentService.createPaymentIntent(priceNumber, 'inr', {
      courseId,
      studentId: req.user.userId,
    });

    // Create transaction record
    await prisma.transaction.create({
      data: {
        stripePaymentId: paymentResult.id,
        userId: req.user.userId,
        instructorId: course.instructorId,
        courseId: course.id,
        amount: priceNumber,
        platformFee,
        netAmount,
        currency: 'inr',
        isSimulated: paymentResult.isSimulated,
      },
    });

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: req.user.userId,
        courseId,
        progressPercent: 0,
      },
      include: {
        course: {
          include: {
            instructor: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Successfully enrolled in course',
      enrollment,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Enrollment failed' });
  }
};

export const getMyEnrollments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.userId },
      include: {
        course: {
          include: {
            category: true,
            instructor: {
              select: { firstName: true, lastName: true, avatar: true },
            },
            modules: {
              include: {
                lessons: { select: { id: true } },
              },
            },
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });

    const formatted = enrollments.map((en) => {
      const totalLessons = en.course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
      return {
        ...en,
        totalLessons,
      };
    });

    res.json({ success: true, enrollments: formatted });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch enrollments' });
  }
};
