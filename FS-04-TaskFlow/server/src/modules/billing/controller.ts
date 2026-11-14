import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { billingService } from './service';
import prisma from '../../config/database';

export const getSubscription = asyncHandler(async (req: Request, res: Response) => {
  const details = await billingService.getSubscriptionDetails(req.tenantId!);
  res.json({ status: 'success', data: details });
});

export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const { plan } = req.body;
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
  });

  const session = await billingService.createCheckoutSession(
    req.tenantId!,
    plan,
    user?.email || 'customer@example.com'
  );

  res.json({ status: 'success', data: session });
});

export const webhook = asyncHandler(async (req: Request, res: Response) => {
  if (req.body) {
    await billingService.handleWebhookEvent(req.body);
  }
  res.json({ received: true });
});

