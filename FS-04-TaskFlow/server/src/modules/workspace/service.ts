import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { CreateWorkspaceInput, UpdateWorkspaceInput } from './validation';

export class WorkspaceService {
  async findAll(tenantId: string) {
    return prisma.workspace.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const workspace = await prisma.workspace.findFirst({
      where: { id, tenantId },
      include: {
        projects: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundError('Workspace');
    }

    return workspace;
  }

  async create(tenantId: string, data: CreateWorkspaceInput) {
    return prisma.workspace.create({
      data: {
        ...data,
        tenantId,
      },
    });
  }

  async update(id: string, tenantId: string, data: UpdateWorkspaceInput) {
    const workspace = await prisma.workspace.findFirst({
      where: { id, tenantId },
    });

    if (!workspace) {
      throw new NotFoundError('Workspace');
    }

    return prisma.workspace.update({
      where: { id },
      data,
    });
  }

  async remove(id: string, tenantId: string) {
    const workspace = await prisma.workspace.findFirst({
      where: { id, tenantId },
    });

    if (!workspace) {
      throw new NotFoundError('Workspace');
    }

    await prisma.workspace.delete({ where: { id } });
  }
}

export const workspaceService = new WorkspaceService();

