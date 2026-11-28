import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { livekitService } from '../services/livekitService';
import { Role } from '@prisma/client';

export const getLiveClasses = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const liveClasses = await prisma.liveClass.findMany({
      include: {
        course: {
          select: { id: true, title: true, slug: true, thumbnail: true },
        },
        instructor: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
      orderBy: { startTime: 'asc' },
    });

    res.json({ success: true, liveClasses });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch live classes' });
  }
};

export const getLiveClassById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const liveClass = await prisma.liveClass.findUnique({
      where: { id },
      include: {
        course: true,
        instructor: {
          select: { id: true, firstName: true, lastName: true, avatar: true, headline: true },
        },
        chatMessages: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!liveClass) {
      res.status(404).json({ success: false, message: 'Live class not found' });
      return;
    }

    res.json({ success: true, liveClass });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch live class details' });
  }
};

export const createLiveClass = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { title, description, courseId, startTime, durationMinutes } = req.body;
    if (!title || !courseId || !startTime) {
      res.status(400).json({ success: false, message: 'Missing required live class fields' });
      return;
    }

    const roomName = `room_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const liveClass = await prisma.liveClass.create({
      data: {
        title,
        description,
        courseId,
        instructorId: req.user.userId,
        roomName,
        startTime: new Date(startTime),
        durationMinutes: durationMinutes ? parseInt(durationMinutes, 10) : 60,
      },
      include: {
        course: true,
        instructor: { select: { firstName: true, lastName: true } },
      },
    });

    res.status(201).json({ success: true, liveClass });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to schedule live class' });
  }
};

export const joinLiveClass = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const liveClass = await prisma.liveClass.findUnique({
      where: { id },
      include: { instructor: true },
    });

    if (!liveClass) {
      res.status(404).json({ success: false, message: 'Live class not found' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    const isPublisher = req.user.role === Role.INSTRUCTOR || req.user.role === Role.ADMIN || liveClass.instructorId === req.user.userId;

    const tokenData = await livekitService.generateToken(
      liveClass.roomName,
      req.user.userId,
      `${user?.firstName || 'Learner'} ${user?.lastName || ''}`,
      isPublisher
    );

    res.json({
      success: true,
      roomName: liveClass.roomName,
      token: tokenData.token,
      isDemoMode: tokenData.isDemoMode,
      liveClass,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to join live session' });
  }
};

export const sendChatMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { message } = req.body;

    if (!message || message.trim() === '') {
      res.status(400).json({ success: false, message: 'Message cannot be empty' });
      return;
    }

    const chatMsg = await prisma.chatMessage.create({
      data: {
        liveClassId: id,
        userId: req.user.userId,
        message: message.trim(),
      },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
    });

    res.status(201).json({ success: true, chatMessage: chatMsg });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to send message' });
  }
};
