import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { CourseStatus, Role } from '@prisma/client';

export const getAllCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, level, search, minPrice, maxPrice, sort } = req.query;

    const where: any = {
      status: CourseStatus.PUBLISHED,
    };

    if (category) {
      where.category = { slug: String(category) };
    }

    if (level) {
      where.level = String(level) as any;
    }

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { description: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(String(minPrice));
      if (maxPrice) where.price.lte = parseFloat(String(maxPrice));
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price-low') orderBy = { price: 'asc' };
    if (sort === 'price-high') orderBy = { price: 'desc' };
    if (sort === 'title') orderBy = { title: 'asc' };

    const courses = await prisma.course.findMany({
      where,
      include: {
        category: true,
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            headline: true,
          },
        },
        modules: {
          include: {
            lessons: {
              select: {
                id: true,
                title: true,
                durationMinutes: true,
                isFreePreview: true,
              },
            },
          },
        },
        reviews: {
          select: { rating: true },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy,
    });

    const formatted = courses.map((c) => {
      const totalLessons = c.modules.reduce((acc, m) => acc + m.lessons.length, 0);
      const totalDuration = c.modules.reduce(
        (acc, m) => acc + m.lessons.reduce((lAcc, l) => lAcc + l.durationMinutes, 0),
        0
      );
      const avgRating =
        c.reviews.length > 0
          ? c.reviews.reduce((acc, r) => acc + r.rating, 0) / c.reviews.length
          : 5.0;

      return {
        ...c,
        totalLessons,
        totalDuration,
        averageRating: Number(avgRating.toFixed(1)),
        reviewCount: c.reviews.length,
        enrollmentCount: c._count.enrollments,
      };
    });

    res.json({ success: true, courses: formatted });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch courses' });
  }
};

export const getCourseBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        category: true,
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            headline: true,
            bio: true,
          },
        },
        modules: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
              include: {
                quiz: {
                  select: { id: true, title: true },
                },
              },
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: { firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        liveClasses: {
          where: { startTime: { gte: new Date() } },
          orderBy: { startTime: 'asc' },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    res.json({ success: true, course });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch course details' });
  }
};

export const createCourse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      title,
      subtitle,
      description,
      categoryId,
      price,
      isFree,
      level,
      thumbnail,
      tags,
      requirements,
      learningOutcomes,
    } = req.body;

    if (!title || !description || !categoryId) {
      res.status(400).json({ success: false, message: 'Title, description, and category are required' });
      return;
    }

    // Auto-generate unique slug
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        subtitle,
        description,
        categoryId,
        price: isFree ? 0 : price || 0,
        isFree: Boolean(isFree),
        level: level || 'BEGINNER',
        thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800',
        tags: Array.isArray(tags) ? tags : [],
        requirements: Array.isArray(requirements) ? requirements : [],
        learningOutcomes: Array.isArray(learningOutcomes) ? learningOutcomes : [],
        instructorId: req.user.userId,
        status: CourseStatus.PUBLISHED, // automatically published for demo
      },
      include: { category: true },
    });

    res.status(201).json({ success: true, course });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create course' });
  }
};

export const updateCourse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    // Check ownership unless admin
    if (req.user?.role !== Role.ADMIN && course.instructorId !== req.user?.userId) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }

    const updated = await prisma.course.update({
      where: { id },
      data: req.body,
    });

    res.json({ success: true, course: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update course' });
  }
};

export const getInstructorCourses = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const courses = await prisma.course.findMany({
      where: { instructorId: req.user.userId },
      include: {
        category: true,
        _count: {
          select: { enrollments: true, modules: true },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, courses });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch instructor courses' });
  }
};
