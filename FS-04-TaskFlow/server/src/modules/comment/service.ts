import prisma from '../../config/database';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { auditService } from '../audit/service';
import { CreateCommentInput } from './validation';

export class CommentService {
  async findByIssue(issueId: string, tenantId: string) {
    const issue = await prisma.issue.findFirst({
      where: { id: issueId, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    return prisma.comment.findMany({
      where: { issueId, parentId: null },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true, email: true },
        },
        replies: {
          include: {
            author: {
              select: { id: true, fullName: true, avatarUrl: true, email: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(issueId: string, authorId: string, tenantId: string, data: CreateCommentInput) {
    const issue = await prisma.issue.findFirst({
      where: { id: issueId, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    if (data.parentId) {
      const parent = await prisma.comment.findFirst({
        where: { id: data.parentId, issueId },
      });
      if (!parent) {
        throw new NotFoundError('Parent comment');
      }
    }

    const comment = await prisma.comment.create({
      data: {
        body: data.body,
        issueId,
        authorId,
        parentId: data.parentId || null,
      },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true, email: true },
        },
      },
    });

    await auditService.log({
      tenantId,
      userId: authorId,
      action: 'COMMENT_CREATED',
      entityType: 'ISSUE',
      entityId: issueId,
      metadata: {
        commentId: comment.id,
        isReply: Boolean(data.parentId),
      },
    });

    return comment;
  }

  async remove(commentId: string, userId: string, userRole: string, tenantId: string) {
    const comment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        issue: { project: { workspace: { tenantId } } },
      },
    });

    if (!comment) {
      throw new NotFoundError('Comment');
    }

    if (comment.authorId !== userId && userRole !== 'OWNER' && userRole !== 'ADMIN') {
      throw new ForbiddenError('You can only delete your own comments');
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    await auditService.log({
      tenantId,
      userId,
      action: 'COMMENT_DELETED',
      entityType: 'ISSUE',
      entityId: comment.issueId,
      metadata: { commentId },
    });
  }
}

export const commentService = new CommentService();

