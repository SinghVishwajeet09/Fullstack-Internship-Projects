import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';

export class BoardService {
  async findByProject(projectId: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspace: { tenantId } },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return prisma.board.findMany({
      where: { projectId },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            issues: {
              orderBy: { position: 'asc' },
              include: {
                assignee: { select: { id: true, fullName: true, avatarUrl: true } },
                labels: { include: { label: true } },
                _count: { select: { comments: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const board = await prisma.board.findFirst({
      where: { id, project: { workspace: { tenantId } } },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            issues: {
              orderBy: { position: 'asc' },
              include: {
                assignee: { select: { id: true, fullName: true, avatarUrl: true } },
                labels: { include: { label: true } },
                _count: { select: { comments: true, attachments: true } },
              },
            },
          },
        },
      },
    });

    if (!board) {
      throw new NotFoundError('Board');
    }

    return board;
  }

  async addColumn(boardId: string, tenantId: string, name: string, color?: string) {
    const board = await prisma.board.findFirst({
      where: { id: boardId, project: { workspace: { tenantId } } },
    });

    if (!board) {
      throw new NotFoundError('Board');
    }

    const lastColumn = await prisma.boardColumn.findFirst({
      where: { boardId },
      orderBy: { position: 'desc' },
    });

    return prisma.boardColumn.create({
      data: {
        name,
        color: color || '#e2e8f0',
        position: lastColumn ? lastColumn.position + 1 : 0,
        boardId,
      },
    });
  }

  async updateColumn(columnId: string, tenantId: string, data: { name?: string; color?: string }) {
    const column = await prisma.boardColumn.findFirst({
      where: { id: columnId, board: { project: { workspace: { tenantId } } } },
    });

    if (!column) {
      throw new NotFoundError('Column');
    }

    return prisma.boardColumn.update({
      where: { id: columnId },
      data,
    });
  }

  async removeColumn(columnId: string, tenantId: string) {
    const column = await prisma.boardColumn.findFirst({
      where: { id: columnId, board: { project: { workspace: { tenantId } } } },
    });

    if (!column) {
      throw new NotFoundError('Column');
    }

    // move issues to null column before deleting
    await prisma.issue.updateMany({
      where: { columnId },
      data: { columnId: null },
    });

    await prisma.boardColumn.delete({ where: { id: columnId } });
  }
}

export const boardService = new BoardService();

