import { describe, it, expect, vi } from 'vitest';
import { requireRole } from '../src/middleware/roleGuard';

describe('Role-Based Access Control Middleware', () => {
  it('should allow OWNER when minimum role is MEMBER', () => {
    const middleware = requireRole('MEMBER');
    const req = { userRole: 'OWNER' } as any;
    const res = {} as any;
    const next = vi.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('should allow ADMIN when minimum role is ADMIN', () => {
    const middleware = requireRole('ADMIN');
    const req = { userRole: 'ADMIN' } as any;
    const res = {} as any;
    const next = vi.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('should deny VIEWER when minimum role is MEMBER', () => {
    const middleware = requireRole('MEMBER');
    const req = { userRole: 'VIEWER' } as any;
    const res = {} as any;
    const next = vi.fn();

    expect(() => middleware(req, res, next)).toThrow('Insufficient permissions');
  });

  it('should deny MEMBER when minimum role is ADMIN', () => {
    const middleware = requireRole('ADMIN');
    const req = { userRole: 'MEMBER' } as any;
    const res = {} as any;
    const next = vi.fn();

    expect(() => middleware(req, res, next)).toThrow('Insufficient permissions');
  });
});
