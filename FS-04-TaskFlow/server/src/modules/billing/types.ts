export interface PlanTier {
  id: 'FREE' | 'PRO' | 'ENTERPRISE';
  name: string;
  priceMonthly: number;
  stripePriceId?: string;
  limits: {
    maxProjects: number;
    maxMembers: number;
    maxStorageMb: number;
    customWorkflows: boolean;
    webhooks: boolean;
  };
  features: string[];
}

export const PLAN_CONFIGS: Record<'FREE' | 'PRO' | 'ENTERPRISE', PlanTier> = {
  FREE: {
    id: 'FREE',
    name: 'Free Starter',
    priceMonthly: 0,
    limits: {
      maxProjects: 3,
      maxMembers: 5,
      maxStorageMb: 100,
      customWorkflows: false,
      webhooks: false,
    },
    features: [
      'Up to 3 active projects',
      'Up to 5 team members',
      'Drag-and-drop Kanban board',
      'Issue comments & attachments',
      '100 MB file storage',
    ],
  },
  PRO: {
    id: 'PRO',
    name: 'Pro Team',
    priceMonthly: 29,
    stripePriceId: 'price_pro_monthly',
    limits: {
      maxProjects: 25,
      maxMembers: 30,
      maxStorageMb: 10000,
      customWorkflows: true,
      webhooks: true,
    },
    features: [
      'Up to 25 active projects',
      'Up to 30 team members',
      'Custom workflow state rules',
      'Incoming & outgoing webhooks',
      'Background analytics reports',
      '10 GB file storage',
      'Priority email support',
    ],
  },
  ENTERPRISE: {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    priceMonthly: 99,
    stripePriceId: 'price_enterprise_monthly',
    limits: {
      maxProjects: 1000,
      maxMembers: 1000,
      maxStorageMb: 500000,
      customWorkflows: true,
      webhooks: true,
    },
    features: [
      'Unlimited projects',
      'Unlimited team members',
      'Dedicated audit logs export',
      'Advanced role-based permissions',
      '500 GB file storage',
      'SLA & 24/7 dedicated support',
    ],
  },
};

