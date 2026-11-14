import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { reportService } from './service';

export const getProjectMetrics = asyncHandler(async (req: Request, res: Response) => {
  const metrics = await reportService.getProjectMetrics(req.params.projectId as string, req.tenantId!);
  res.json({ status: 'success', data: metrics });
});

export const triggerReportJob = asyncHandler(async (req: Request, res: Response) => {
  const result = await reportService.queueReportGeneration(
    req.params.projectId as string,
    req.tenantId!,
    req.userId!
  );
  res.status(202).json({ status: 'success', data: result });
});

