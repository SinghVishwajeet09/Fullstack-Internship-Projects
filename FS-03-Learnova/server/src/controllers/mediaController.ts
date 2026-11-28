import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { videoProcessingService } from '../services/videoProcessingService';
import path from 'path';

export const uploadMedia = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const file = req.file;
    const relativePath = path.posix.join('videos', file.filename);
    const directUrl = videoProcessingService.getDeliveryUrl(relativePath);

    res.status(201).json({
      success: true,
      file: {
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        url: directUrl,
        relativePath,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Media upload failed' });
  }
};

export const triggerVideoTranscode = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { lessonId, relativePath } = req.body;
    if (!lessonId || !relativePath) {
      res.status(400).json({ success: false, message: 'lessonId and relativePath are required' });
      return;
    }

    // Process to HLS
    const result = await videoProcessingService.processVideo(relativePath, lessonId);

    // Update lesson record with HLS URL and COMPLETED status
    const updatedLesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        hlsUrl: result.hlsUrl,
        videoProcessing: 'COMPLETED',
        durationMinutes: result.duration,
      },
    });

    res.json({
      success: true,
      message: 'Video transcoding finished successfully',
      hlsUrl: result.hlsUrl,
      lesson: updatedLesson,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Transcoding failed' });
  }
};
