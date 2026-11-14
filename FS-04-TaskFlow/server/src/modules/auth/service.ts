import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/database';
import { config } from '../../config';
import { ConflictError, UnauthorizedError } from '../../utils/errors';
import { RegisterInput, LoginInput } from './validation';

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const slugTaken = await prisma.tenant.findUnique({
      where: { slug: input.tenantSlug },
    });

    if (slugTaken) {
      throw new ConflictError('Organization slug is already taken');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const result = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: input.tenantName,
          slug: input.tenantSlug,
        },
      });

      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash,
          fullName: input.fullName,
        },
      });

      await tx.tenantUser.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          role: 'OWNER',
        },
      });

      // set up default workspace
      const workspace = await tx.workspace.create({
        data: {
          name: 'Default',
          description: 'Default workspace',
          tenantId: tenant.id,
        },
      });

      return { user, tenant, workspace };
    });

    const tokens = this.generateTokens(result.user.id, result.tenant.id, 'OWNER');

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        fullName: result.user.fullName,
      },
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        slug: result.tenant.slug,
      },
      ...tokens,
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        tenants: {
          include: { tenant: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const validPassword = await bcrypt.compare(input.password, user.passwordHash);
    if (!validPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.tenants.length === 0) {
      throw new UnauthorizedError('No organization found for this account');
    }

    // default to first tenant
    const tenantUser = user.tenants[0];
    const tokens = this.generateTokens(user.id, tenantUser.tenantId, tenantUser.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      tenant: {
        id: tenantUser.tenant.id,
        name: tenantUser.tenant.name,
        slug: tenantUser.tenant.slug,
      },
      role: tenantUser.role,
      ...tokens,
    };
  }

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret) as {
        userId: string;
        tenantId: string;
        role: string;
      };

      const tenantUser = await prisma.tenantUser.findFirst({
        where: {
          userId: decoded.userId,
          tenantId: decoded.tenantId,
        },
      });

      if (!tenantUser) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      return this.generateTokens(decoded.userId, decoded.tenantId, tenantUser.role);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  private generateTokens(userId: string, tenantId: string, role: string) {
    const accessToken = jwt.sign(
      { userId, tenantId, role },
      config.jwt.secret,
      { expiresIn: config.jwt.accessExpiry }
    );

    const refreshToken = jwt.sign(
      { userId, tenantId, role },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiry }
    );

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
