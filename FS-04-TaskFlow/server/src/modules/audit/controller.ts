import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { auditService } from './service';

export const getByEntity = asyncHandler(async (req: Request, res: Response) => {
  const { entityType, entityId } = req.params;
  const logs = await auditService.findByEntity(req.tenantId!, entityType as string, entityId as string);
  res.json({ status: 'success', data: logs });
});

export const getRecent = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
  const logs = await auditService.findRecent(req.tenantId!, limit);
  res.json({ status: 'success', data: logs });
});

