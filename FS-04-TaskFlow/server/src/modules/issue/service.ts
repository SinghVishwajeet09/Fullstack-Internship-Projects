import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { CreateIssueInput, UpdateIssueInput, MoveIssueInput } from './validation';
import { auditService } from '../audit/service';
import { workflowService } from '../workflow/workflowService';
import { webhookService } from '../webhook/service';
import { jobQueue } from '../../jobs/queue';

export class IssueService {
  async findByProject(projectId: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return prisma.issue.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, fullName: true, avatarUrl: true } },
        reporter: { select: { id: true, fullName: true } },
        column: { select: { id: true, name: true } },
        sprint: { select: { id: true, name: true } },
        labels: { include: { label: true } },
        _count: { select: { comments: true, attachments: true } },
      },
      orderBy: { position: 'asc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const issue = await prisma.issue.findFirst({
      where: { id, project: { workspace: { tenantId } } },
      include: {
        assignee: { select: { id: true, fullName: true, avatarUrl: true, email: true } },
        reporter: { select: { id: true, fullName: true, email: true } },
        column: true,
        sprint: true,
        labels: { include: { label: true } },
        comments: {
          where: { parentId: null },
          include: {
            author: { select: { id: true, fullName: true, avatarUrl: true } },
            replies: {
              include: {
                author: { select: { id: true, fullName: true, avatarUrl: true } },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    return issue;
  }

  async create(tenantId: string, reporterId: string, data: CreateIssueInput) {
    const project = await prisma.project.findFirst({
      where: { id: data.projectId, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    const lastIssue = await prisma.issue.findFirst({
      where: { projectId: data.projectId, columnId: data.columnId || null },
      orderBy: { position: 'desc' },
    });

    const position = lastIssue ? lastIssue.position + 1 : 0;

    const issue = await prisma.issue.create({
      data: {
        ...data,
        reporterId,
        position,
      },
      include: {
        assignee: { select: { id: true, fullName: true, avatarUrl: true } },
        reporter: { select: { id: true, fullName: true } },
        column: { select: { id: true, name: true } },
      },
    });

    await auditService.log({
      tenantId,
      userId: reporterId,
      action: 'ISSUE_CREATED',
      entityType: 'ISSUE',
      entityId: issue.id,
      metadata: {
        title: issue.title,
        type: issue.type,
        priority: issue.priority,
        projectId: issue.projectId,
      },
    });

    webhookService.triggerEvent(tenantId, 'issue.created', {
      issueId: issue.id,
      title: issue.title,
      projectId: issue.projectId,
    }).catch(console.error);

    if (issue.assigneeId) {
      jobQueue.enqueue('NOTIFICATION', tenantId, {
        userId: issue.assigneeId,
        title: 'Issue Assigned',
        message: `You were assigned to "${issue.title}"`,
      }).catch(console.error);
    }

    return issue;
  }

  async update(id: string, tenantId: string, userId: string, data: UpdateIssueInput) {
    const issue = await prisma.issue.findFirst({
      where: { id, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    if (data.columnId && data.columnId !== issue.columnId) {
      await workflowService.validateTransition(id, data.columnId);
    }

    const updated = await prisma.issue.update({
      where: { id },
      data,
      include: {
        assignee: { select: { id: true, fullName: true, avatarUrl: true } },
        reporter: { select: { id: true, fullName: true } },
        column: { select: { id: true, name: true } },
        sprint: { select: { id: true, name: true } },
      },
    });

    await auditService.log({
      tenantId,
      userId,
      action: 'ISSUE_UPDATED',
      entityType: 'ISSUE',
      entityId: id,
      metadata: { changes: Object.keys(data) },
    });

    webhookService.triggerEvent(tenantId, 'issue.updated', {
      issueId: id,
      changes: Object.keys(data),
    }).catch(console.error);

    return updated;
  }

  async moveIssue(id: string, tenantId: string, userId: string, data: MoveIssueInput) {
    const issue = await prisma.issue.findFirst({
      where: { id, project: { workspace: { tenantId } } },
      include: { column: true },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    if (data.columnId !== issue.columnId) {
      await workflowService.validateTransition(id, data.columnId);
    }

    await prisma.issue.updateMany({
      where: {
        columnId: data.columnId,
        position: { gte: data.position },
        id: { not: id },
      },
      data: { position: { increment: 1 } },
    });

    const updated = await prisma.issue.update({
      where: { id },
      data: {
        columnId: data.columnId,
        position: data.position,
      },
      include: {
        assignee: { select: { id: true, fullName: true, avatarUrl: true } },
        column: { select: { id: true, name: true } },
      },
    });

    await auditService.log({
      tenantId,
      userId,
      action: 'ISSUE_MOVED',
      entityType: 'ISSUE',
      entityId: id,
      metadata: {
        fromColumn: issue.column?.name || 'Backlog',
        toColumn: updated.column?.name || 'Unknown',
        newPosition: data.position,
      },
    });

    webhookService.triggerEvent(tenantId, 'issue.moved', {
      issueId: id,
      from: issue.column?.name || 'Backlog',
      to: updated.column?.name || 'Unknown',
    }).catch(console.error);

    return updated;
  }

  async remove(id: string, tenantId: string, userId: string) {
    const issue = await prisma.issue.findFirst({
      where: { id, project: { workspace: { tenantId } } },
    });

    if (!issue) {
      throw new NotFoundError('Issue');
    }

    await prisma.issue.delete({ where: { id } });

    await auditService.log({
      tenantId,
      userId,
      action: 'ISSUE_DELETED',
      entityType: 'ISSUE',
      entityId: id,
      metadata: { title: issue.title },
    });

    webhookService.triggerEvent(tenantId, 'issue.deleted', {
      issueId: id,
      title: issue.title,
    }).catch(console.error);
  }
}

export const issueService = new IssueService();
