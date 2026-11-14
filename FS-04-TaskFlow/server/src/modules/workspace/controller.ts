import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { workspaceService } from './service';

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const workspaces = await workspaceService.findAll(req.tenantId!);
  res.json({ status: 'success', data: workspaces });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const workspace = await workspaceService.findById(req.params.id as string, req.tenantId!);
  res.json({ status: 'success', data: workspace });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const workspace = await workspaceService.create(req.tenantId!, req.body);
  res.status(201).json({ status: 'success', data: workspace });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const workspace = await workspaceService.update(req.params.id as string, req.tenantId!, req.body);
  res.json({ status: 'success', data: workspace });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await workspaceService.remove(req.params.id as string, req.tenantId!);
  res.status(204).send();
});
