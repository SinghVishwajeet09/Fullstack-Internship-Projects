import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { uploadMedia, triggerVideoTranscode } from '../controllers/mediaController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '@prisma/client';
import { config } from '../config';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.resolve(process.cwd(), config.uploadDir, 'videos');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `video-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

const router = Router();

router.post('/upload', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), upload.single('video'), uploadMedia);
router.post('/transcode', authenticate, authorize([Role.INSTRUCTOR, Role.ADMIN]), triggerVideoTranscode);

export default router;
