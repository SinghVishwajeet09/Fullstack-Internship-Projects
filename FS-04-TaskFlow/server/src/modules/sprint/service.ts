import prisma from '../../config/database';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { CreateSprintInput, UpdateSprintInput } from './validation';

export class SprintService {
  async findByProject(projectId: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return prisma.sprint.findMany({
      where: { projectId },
      include: {
        _count: { select: { issues: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const sprint = await prisma.sprint.findFirst({
      where: { id, project: { workspace: { tenantId } } },
      include: {
        issues: {
          include: {
            assignee: { select: { id: true, fullName: true, avatarUrl: true } },
            column: { select: { id: true, name: true } },
            labels: { include: { label: true } },
          },
          orderBy: { position: 'asc' },
        },
      },
    });

    if (!sprint) {
      throw new NotFoundError('Sprint');
    }

    return sprint;
  }

  async create(tenantId: string, data: CreateSprintInput) {
    const project = await prisma.project.findFirst({
      where: { id: data.projectId, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return prisma.sprint.create({
      data: {
        name: data.name,
        goal: data.goal,
        projectId: data.projectId,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
  }

  async update(id: string, tenantId: string, data: UpdateSprintInput) {
    const sprint = await prisma.sprint.findFirst({
      where: { id, project: { workspace: { tenantId } } },
    });

    if (!sprint) {
      throw new NotFoundError('Sprint');
    }

    // only one active sprint per project at a time
    if (data.status === 'ACTIVE') {
      const activeSprint = await prisma.sprint.findFirst({
        where: {
          projectId: sprint.projectId,
          status: 'ACTIVE',
          id: { not: id },
        },
      });

      if (activeSprint) {
        throw new ValidationError('Another sprint is already active. Complete it first.');
      }
    }

    const updateData: any = { ...data };
    if (data.startDate !== undefined) {
      updateData.startDate = data.startDate ? new Date(data.startDate) : null;
    }
    if (data.endDate !== undefined) {
      updateData.endDate = data.endDate ? new Date(data.endDate) : null;
    }

    return prisma.sprint.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string, tenantId: string) {
    const sprint = await prisma.sprint.findFirst({
      where: { id, project: { workspace: { tenantId } } },
    });

    if (!sprint) {
      throw new NotFoundError('Sprint');
    }

    // unassign issues from this sprint before deleting
    await prisma.issue.updateMany({
      where: { sprintId: id },
      data: { sprintId: null },
    });

    await prisma.sprint.delete({ where: { id } });
  }
}

export const sprintService = new SprintService();

