import prisma from '../../config/database';
import { NotFoundError, ConflictError } from '../../utils/errors';
import { CreateProjectInput, UpdateProjectInput } from './validation';

export class ProjectService {
  async findAll(tenantId: string, workspaceId?: string) {
    const where: any = {};

    if (workspaceId) {
      where.workspaceId = workspaceId;
      where.workspace = { tenantId };
    } else {
      where.workspace = { tenantId };
    }

    return prisma.project.findMany({
      where,
      include: { workspace: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id, workspace: { tenantId } },
      include: {
        workspace: { select: { id: true, name: true } },
        boards: { orderBy: { createdAt: 'desc' } },
        sprints: { orderBy: { createdAt: 'desc' } },
        _count: { select: { issues: true } },
      },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return project;
  }

  async create(tenantId: string, data: CreateProjectInput) {
    // verify workspace belongs to tenant
    const workspace = await prisma.workspace.findFirst({
      where: { id: data.workspaceId, tenantId },
    });

    if (!workspace) {
      throw new NotFoundError('Workspace');
    }

    // check unique key within workspace
    const existing = await prisma.project.findFirst({
      where: { workspaceId: data.workspaceId, key: data.key },
    });

    if (existing) {
      throw new ConflictError(`Project key "${data.key}" is already used in this workspace`);
    }

    const project = await prisma.project.create({
      data,
    });

    // create a default board with standard columns
    const board = await prisma.board.create({
      data: {
        name: 'Main Board',
        projectId: project.id,
      },
    });

    const defaultColumns = [
      { name: 'To Do', position: 0, color: '#94a3b8' },
      { name: 'In Progress', position: 1, color: '#3b82f6' },
      { name: 'In Review', position: 2, color: '#f59e0b' },
      { name: 'Done', position: 3, color: '#22c55e' },
    ];

    await prisma.boardColumn.createMany({
      data: defaultColumns.map((col) => ({ ...col, boardId: board.id })),
    });

    return project;
  }

  async update(id: string, tenantId: string, data: UpdateProjectInput) {
    const project = await prisma.project.findFirst({
      where: { id, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return prisma.project.update({
      where: { id },
      data,
    });
  }

  async remove(id: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    await prisma.project.delete({ where: { id } });
  }
}

export const projectService = new ProjectService();

