import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { commentService } from './service';

export const getByIssue = asyncHandler(async (req: Request, res: Response) => {
  const comments = await commentService.findByIssue(req.params.issueId as string, req.tenantId!);
  res.json({ status: 'success', data: comments });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const comment = await commentService.create(
    req.params.issueId as string,
    req.userId!,
    req.tenantId!,
    req.body
  );
  res.status(201).json({ status: 'success', data: comment });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await commentService.remove(
    req.params.commentId as string,
    req.userId!,
    req.userRole!,
    req.tenantId!
  );
  res.status(204).send();
});

