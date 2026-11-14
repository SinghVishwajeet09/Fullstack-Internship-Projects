import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { attachmentService } from './service';
import { ValidationError } from '../../utils/errors';

export const getByIssue = asyncHandler(async (req: Request, res: Response) => {
  const attachments = await attachmentService.findByIssue(req.params.issueId as string, req.tenantId!);
  res.json({ status: 'success', data: attachments });
});

export const upload = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ValidationError('No file provided');
  }

  const attachment = await attachmentService.create(
    req.params.issueId as string,
    req.tenantId!,
    req.userId!,
    req.file
  );

  res.status(201).json({ status: 'success', data: attachment });
});

export const download = asyncHandler(async (req: Request, res: Response) => {
  const { attachment, fullPath } = await attachmentService.getFile(
    req.params.attachmentId as string,
    req.tenantId!
  );

  res.setHeader('Content-Type', attachment.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${attachment.filename}"`);
  res.sendFile(fullPath);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await attachmentService.remove(
    req.params.attachmentId as string,
    req.tenantId!,
    req.userId!
  );
  res.status(204).send();
});

