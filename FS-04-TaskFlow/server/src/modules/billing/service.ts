import Stripe from 'stripe';
import prisma from '../../config/database';
import { config } from '../../config';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { PLAN_CONFIGS, PlanTier } from './types';
import { auditService } from '../audit/service';

export class BillingService {
  private stripe: Stripe | null = null;

  constructor() {
    if (config.stripe.secretKey && !config.stripe.secretKey.includes('your_key_here')) {
      this.stripe = new Stripe(config.stripe.secretKey);
    }
  }

  async getSubscriptionDetails(tenantId: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundError('Tenant');
    }

    const [projectsUsed, membersUsed] = await Promise.all([
      prisma.project.count({
        where: { workspace: { tenantId } },
      }),
      prisma.tenantUser.count({
        where: { tenantId },
      }),
    ]);

    const currentPlan: PlanTier = PLAN_CONFIGS[tenant.plan];

    return {
      plan: tenant.plan,
      planDetails: currentPlan,
      usage: {
        projectsUsed,
        projectsLimit: currentPlan.limits.maxProjects,
        membersUsed,
        membersLimit: currentPlan.limits.maxMembers,
      },
      stripeCustomerId: tenant.stripeCustomerId,
      stripeSubId: tenant.stripeSubId,
      availablePlans: Object.values(PLAN_CONFIGS),
    };
  }

  async checkLimits(tenantId: string, resource: 'projects' | 'members') {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) throw new NotFoundError('Tenant');

    const plan = PLAN_CONFIGS[tenant.plan];

    if (resource === 'projects') {
      const projectsCount = await prisma.project.count({
        where: { workspace: { tenantId } },
      });
      if (projectsCount >= plan.limits.maxProjects) {
        throw new ForbiddenError(
          `Project limit reached for ${plan.name} (${plan.limits.maxProjects} projects max). Please upgrade to create more.`
        );
      }
    } else if (resource === 'members') {
      const membersCount = await prisma.tenantUser.count({
        where: { tenantId },
      });
      if (membersCount >= plan.limits.maxMembers) {
        throw new ForbiddenError(
          `Member limit reached for ${plan.name} (${plan.limits.maxMembers} members max). Please upgrade to invite more.`
        );
      }
    }
  }

  async createCheckoutSession(tenantId: string, targetPlan: 'PRO' | 'ENTERPRISE', userEmail: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) throw new NotFoundError('Tenant');

    // If Stripe is configured in environment
    if (this.stripe) {
      let customerId = tenant.stripeCustomerId;

      if (!customerId) {
        const customer = await this.stripe.customers.create({
          email: userEmail,
          name: tenant.name,
          metadata: { tenantId },
        });
        customerId = customer.id;
        await prisma.tenant.update({
          where: { id: tenantId },
          data: { stripeCustomerId: customerId },
        });
      }

      const planConfig = PLAN_CONFIGS[targetPlan];
      const session = await this.stripe.checkout.sessions.create({
        customer: customerId,
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `TaskFlow ${planConfig.name}`,
                description: planConfig.features.join(', '),
              },
              unit_amount: planConfig.priceMonthly * 100,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: 'http://localhost:5173/billing?session_id={CHECKOUT_SESSION_ID}&success=true',
        cancel_url: 'http://localhost:5173/billing?canceled=true',
        metadata: {
          tenantId,
          targetPlan,
        },
      });

      return { url: session.url };
    }

    // Resilient Local Test-Mode Simulation:
    // If developer hasn't configured live Stripe API keys, update plan directly in test mode!
    await prisma.tenant.update({
      where: { id: tenantId },
      data: { plan: targetPlan },
    });

    await auditService.log({
      tenantId,
      action: 'PLAN_UPGRADED',
      entityType: 'TENANT',
      entityId: tenantId,
      metadata: { newPlan: targetPlan, mode: 'test_simulation' },
    });

    return {
      url: 'http://localhost:5173/billing?success=true&mode=simulated',
      message: `Plan upgraded to ${targetPlan} in test mode.`,
    };
  }

  async handleWebhookEvent(event: Stripe.Event) {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = session.metadata?.tenantId;
        const targetPlan = session.metadata?.targetPlan as 'PRO' | 'ENTERPRISE';

        if (tenantId && targetPlan) {
          await prisma.tenant.update({
            where: { id: tenantId },
            data: {
              plan: targetPlan,
              stripeSubId: session.subscription as string,
            },
          });
          await auditService.log({
            tenantId,
            action: 'SUBSCRIPTION_ACTIVATED',
            entityType: 'TENANT',
            entityId: tenantId,
            metadata: { plan: targetPlan, subscriptionId: session.subscription },
          });
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const tenant = await prisma.tenant.findFirst({
          where: { stripeSubId: sub.id },
        });
        if (tenant) {
          await prisma.tenant.update({
            where: { id: tenant.id },
            data: { plan: 'FREE', stripeSubId: null },
          });
        }
        break;
      }
    }
  }
}

export const billingService = new BillingService();
