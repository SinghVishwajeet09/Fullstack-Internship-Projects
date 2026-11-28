import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { videoProcessingService } from '../services/videoProcessingService';
import { certificateService } from '../services/certificateService';

export const getLesson = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: {
              include: {
                modules: {
                  orderBy: { orderIndex: 'asc' },
                  include: {
                    lessons: {
                      orderBy: { orderIndex: 'asc' },
                      select: {
                        id: true,
                        title: true,
                        durationMinutes: true,
                        isFreePreview: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        quiz: {
          include: {
            questions: {
              include: {
                options: {
                  select: { id: true, optionText: true }, // hide isCorrect for test-taking
                },
              },
            },
          },
        },
      },
    });

    if (!lesson) {
      res.status(404).json({ success: false, message: 'Lesson not found' });
      return;
    }

    // Get student progress record if authenticated
    let progress = null;
    if (req.user) {
      progress = await prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: req.user.userId,
            lessonId: id,
          },
        },
      });
    }

    res.json({ success: true, lesson, progress });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch lesson' });
  }
};

export const updateLessonProgress = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { isCompleted, lastPositionSeconds } = req.body;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: { module: { include: { course: true } } },
    });

    if (!lesson) {
      res.status(404).json({ success: false, message: 'Lesson not found' });
      return;
    }

    const courseId = lesson.module.courseId;

    // Upsert lesson progress
    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: req.user.userId,
          lessonId: id,
        },
      },
      create: {
        userId: req.user.userId,
        lessonId: id,
        isCompleted: Boolean(isCompleted),
        lastPositionSeconds: lastPositionSeconds || 0,
        completedAt: isCompleted ? new Date() : null,
      },
      update: {
        isCompleted: isCompleted !== undefined ? Boolean(isCompleted) : undefined,
        lastPositionSeconds: lastPositionSeconds !== undefined ? lastPositionSeconds : undefined,
        completedAt: isCompleted ? new Date() : undefined,
      },
    });

    // Recalculate Course progress percentage
    const allCourseLessons = await prisma.lesson.findMany({
      where: { module: { courseId } },
      select: { id: true },
    });

    const completedCount = await prisma.lessonProgress.count({
      where: {
        userId: req.user.userId,
        lessonId: { in: allCourseLessons.map((l) => l.id) },
        isCompleted: true,
      },
    });

    const totalLessons = allCourseLessons.length;
    const progressPercent = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;
    const isCourseCompleted = progressPercent >= 100;

    // Update Enrollment
    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: req.user.userId,
          courseId,
        },
      },
      create: {
        userId: req.user.userId,
        courseId,
        progressPercent,
        isCompleted: isCourseCompleted,
        completedAt: isCourseCompleted ? new Date() : null,
      },
      update: {
        progressPercent,
        isCompleted: isCourseCompleted,
        completedAt: isCourseCompleted ? new Date() : null,
      },
    });

    // If course completed, generate certificate automatically
    let certificate = null;
    if (isCourseCompleted) {
      const existingCert = await prisma.certificate.findUnique({
        where: {
          userId_courseId: {
            userId: req.user.userId,
            courseId,
          },
        },
      });

      if (!existingCert) {
        const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
        const course = await prisma.course.findUnique({
          where: { id: courseId },
          include: { instructor: true },
        });

        if (user && course) {
          const certCode = `LRN-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
          const formattedDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });

          const pdfUrl = await certificateService.generateCertificate({
            certificateCode: certCode,
            studentName: `${user.firstName} ${user.lastName}`,
            courseTitle: course.title,
            completionDate: formattedDate,
            instructorName: `${course.instructor.firstName} ${course.instructor.lastName}`,
          });

          certificate = await prisma.certificate.create({
            data: {
              certificateCode: certCode,
              userId: req.user.userId,
              courseId,
              pdfUrl,
            },
          });
        }
      } else {
        certificate = existingCert;
      }
    }

    res.json({
      success: true,
      progress,
      courseProgress: progressPercent,
      isCourseCompleted,
      certificate,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update progress' });
  }
};
