import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sprintService } from './service';

export const getByProject = asyncHandler(async (req: Request, res: Response) => {
  const sprints = await sprintService.findByProject(req.params.projectId as string, req.tenantId!);
  res.json({ status: 'success', data: sprints });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const sprint = await sprintService.findById(req.params.id as string, req.tenantId!);
  res.json({ status: 'success', data: sprint });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const sprint = await sprintService.create(req.tenantId!, req.body);
  res.status(201).json({ status: 'success', data: sprint });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const sprint = await sprintService.update(req.params.id as string, req.tenantId!, req.body);
  res.json({ status: 'success', data: sprint });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await sprintService.remove(req.params.id as string, req.tenantId!);
  res.status(204).send();
});
