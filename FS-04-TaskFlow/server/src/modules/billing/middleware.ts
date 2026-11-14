import { Request, Response, NextFunction } from 'express';
import { billingService } from './service';

export function enforcePlanLimit(resource: 'projects' | 'members') {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (req.tenantId) {
        await billingService.checkLimits(req.tenantId, resource);
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

