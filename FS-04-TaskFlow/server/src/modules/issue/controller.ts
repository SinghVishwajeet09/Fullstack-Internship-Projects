import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { issueService } from './service';

export const getByProject = asyncHandler(async (req: Request, res: Response) => {
  const issues = await issueService.findByProject(req.params.projectId as string, req.tenantId!);
  res.json({ status: 'success', data: issues });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const issue = await issueService.findById(req.params.id as string, req.tenantId!);
  res.json({ status: 'success', data: issue });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const issue = await issueService.create(req.tenantId!, req.userId!, req.body);
  res.status(201).json({ status: 'success', data: issue });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const issue = await issueService.update(req.params.id as string, req.tenantId!, req.userId!, req.body);
  res.json({ status: 'success', data: issue });
});

export const move = asyncHandler(async (req: Request, res: Response) => {
  const issue = await issueService.moveIssue(req.params.id as string, req.tenantId!, req.userId!, req.body);
  res.json({ status: 'success', data: issue });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await issueService.remove(req.params.id as string, req.tenantId!, req.userId!);
  res.status(204).send();
});
