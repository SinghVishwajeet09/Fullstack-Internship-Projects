import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { boardService } from './service';

export const getByProject = asyncHandler(async (req: Request, res: Response) => {
  const boards = await boardService.findByProject(req.params.projectId as string, req.tenantId!);
  res.json({ status: 'success', data: boards });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const board = await boardService.findById(req.params.id as string, req.tenantId!);
  res.json({ status: 'success', data: board });
});

export const addColumn = asyncHandler(async (req: Request, res: Response) => {
  const { name, color } = req.body;
  const column = await boardService.addColumn(req.params.boardId as string, req.tenantId!, name, color);
  res.status(201).json({ status: 'success', data: column });
});

export const updateColumn = asyncHandler(async (req: Request, res: Response) => {
  const column = await boardService.updateColumn(req.params.columnId as string, req.tenantId!, req.body);
  res.json({ status: 'success', data: column });
});

export const removeColumn = asyncHandler(async (req: Request, res: Response) => {
  await boardService.removeColumn(req.params.columnId as string, req.tenantId!);
  res.status(204).send();
});
