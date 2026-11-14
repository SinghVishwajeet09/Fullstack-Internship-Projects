import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { webhookService } from './service';

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const webhooks = await webhookService.findAll(req.tenantId!);
  res.json({ status: 'success', data: webhooks });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const webhook = await webhookService.create(req.tenantId!, req.body);
  res.status(201).json({ status: 'success', data: webhook });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await webhookService.remove(req.params.id as string, req.tenantId!);
  res.status(204).send();
});

export const testWebhook = asyncHandler(async (req: Request, res: Response) => {
  const webhooks = await webhookService.findAll(req.tenantId!);
  const webhook = webhooks.find((w) => w.id === req.params.id);

  if (!webhook) {
    res.status(404).json({ status: 'error', message: 'Webhook not found' });
    return;
  }

  const result = await webhookService.deliverPayload(
    webhook.url,
    webhook.secret,
    'ping',
    { message: 'TaskFlow test ping webhook' }
  );

  res.json({ status: 'success', data: result });
});

