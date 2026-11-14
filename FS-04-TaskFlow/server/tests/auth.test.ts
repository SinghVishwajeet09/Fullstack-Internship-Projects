import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { registerSchema, loginSchema } from '../src/modules/auth/validation';

describe('Auth Validation & Security', () => {
  it('should validate valid registration inputs', () => {
    const validData = {
      email: 'alex@company.io',
      password: 'StrongPassword123!',
      fullName: 'Alex Miller',
      tenantName: 'Acme SaaS',
      tenantSlug: 'acme-saas',
    };

    const parsed = registerSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('should reject invalid tenant slug with spaces or uppercase', () => {
    const invalidSlug = {
      email: 'alex@company.io',
      password: 'StrongPassword123!',
      fullName: 'Alex Miller',
      tenantName: 'Acme SaaS',
      tenantSlug: 'Acme SaaS Invalid!',
    };

    const parsed = registerSchema.safeParse(invalidSlug);
    expect(parsed.success).toBe(false);
  });

  it('should reject short password in registration', () => {
    const shortPassword = {
      email: 'alex@company.io',
      password: 'short',
      fullName: 'Alex Miller',
      tenantName: 'Acme SaaS',
      tenantSlug: 'acme-saas',
    };

    const parsed = registerSchema.safeParse(shortPassword);
    expect(parsed.success).toBe(false);
  });

  it('should correctly hash and verify passwords using bcrypt', async () => {
    const rawPassword = 'SecurePassword2026';
    const hash = await bcrypt.hash(rawPassword, 10);

    expect(hash).not.toBe(rawPassword);
    const isValid = await bcrypt.compare(rawPassword, hash);
    expect(isValid).toBe(true);

    const isWrong = await bcrypt.compare('WrongPassword', hash);
    expect(isWrong).toBe(false);
  });

  it('should sign and verify JWT tokens with tenant and user claims', () => {
    const secret = 'test-secret-key';
    const payload = {
      userId: 'user-uuid-123',
      tenantId: 'tenant-uuid-456',
      role: 'ADMIN',
    };

    const token = jwt.sign(payload, secret, { expiresIn: '15m' });
    const decoded = jwt.verify(token, secret) as typeof payload;

    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.tenantId).toBe(payload.tenantId);
    expect(decoded.role).toBe(payload.role);
  });
});

