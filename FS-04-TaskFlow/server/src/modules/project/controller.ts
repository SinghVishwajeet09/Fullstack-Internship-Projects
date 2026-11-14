import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { projectService } from './service';

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const workspaceId = req.query.workspaceId as string | undefined;
  const projects = await projectService.findAll(req.tenantId!, workspaceId);
  res.json({ status: 'success', data: projects });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.findById(req.params.id as string, req.tenantId!);
  res.json({ status: 'success', data: project });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.create(req.tenantId!, req.body);
  res.status(201).json({ status: 'success', data: project });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.update(req.params.id as string, req.tenantId!, req.body);
  res.json({ status: 'success', data: project });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await projectService.remove(req.params.id as string, req.tenantId!);
  res.status(204).send();
});
