import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../../middleware/auth';
import { config } from '../../config';
import * as attachmentController from './controller';

const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxSize },
});

const router = Router();

router.use(authenticate);

router.get('/issue/:issueId', attachmentController.getByIssue);
router.post('/issue/:issueId', upload.single('file'), attachmentController.upload);
router.get('/:attachmentId/download', attachmentController.download);
router.delete('/:attachmentId', attachmentController.remove);

export default router;

