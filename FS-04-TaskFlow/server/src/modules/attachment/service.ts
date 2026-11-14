import fs from 'fs';
import path from 'path';
import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { auditService } from '../audit/service';

export class AttachmentService {
  async findByIssue(issueId: string, tenantId: string) {
    const issue = await prisma.issue.findFirst({
      where: { id: issueId, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    return prisma.attachment.findMany({
      where: { issueId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getFile(attachmentId: string, tenantId: string) {
    const attachment = await prisma.attachment.findFirst({
      where: {
        id: attachmentId,
        issue: { project: { workspace: { tenantId } } },
      },
    });

    if (!attachment) {
      throw new NotFoundError('Attachment');
    }

    const fullPath = path.resolve(attachment.path);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundError('File');
    }

    return { attachment, fullPath };
  }

  async create(issueId: string, tenantId: string, userId: string, file: Express.Multer.File) {
    const issue = await prisma.issue.findFirst({
      where: { id: issueId, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      if (file?.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw new NotFoundError('Issue');
    }

    const attachment = await prisma.attachment.create({
      data: {
        filename: file.originalname,
        path: file.path,
        mimeType: file.mimetype,
        size: file.size,
        issueId,
      },
    });

    await auditService.log({
      tenantId,
      userId,
      action: 'ATTACHMENT_UPLOADED',
      entityType: 'ISSUE',
      entityId: issueId,
      metadata: {
        attachmentId: attachment.id,
        filename: attachment.filename,
        size: attachment.size,
      },
    });

    return attachment;
  }

  async remove(attachmentId: string, tenantId: string, userId: string) {
    const attachment = await prisma.attachment.findFirst({
      where: {
        id: attachmentId,
        issue: { project: { workspace: { tenantId } } },
      },
    });

    if (!attachment) {
      throw new NotFoundError('Attachment');
    }

    const fullPath = path.resolve(attachment.path);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch (err) {
        console.error('Failed to delete physical file:', err);
      }
    }

    await prisma.attachment.delete({
      where: { id: attachmentId },
    });

    await auditService.log({
      tenantId,
      userId,
      action: 'ATTACHMENT_DELETED',
      entityType: 'ISSUE',
      entityId: attachment.issueId,
      metadata: {
        attachmentId,
        filename: attachment.filename,
      },
    });
  }
}

export const attachmentService = new AttachmentService();

