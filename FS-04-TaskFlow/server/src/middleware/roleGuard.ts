import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors';

type AllowedRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

const ROLE_HIERARCHY: Record<AllowedRole, number> = {
  VIEWER: 0,
  MEMBER: 1,
  ADMIN: 2,
  OWNER: 3,
};

export function requireRole(minimumRole: AllowedRole) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const userRole = req.userRole as AllowedRole;

    if (!userRole || ROLE_HIERARCHY[userRole] < ROLE_HIERARCHY[minimumRole]) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
}

