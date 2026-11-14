import crypto from 'crypto';
import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { jobQueue } from '../../jobs/queue';
import { CreateWebhookInput } from './validation';

export class WebhookService {
  async findAll(tenantId: string) {
    return prisma.webhook.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(tenantId: string, data: CreateWebhookInput) {
    const secret = `whsec_${crypto.randomBytes(24).toString('hex')}`;

    return prisma.webhook.create({
      data: {
        url: data.url,
        events: data.events,
        secret,
        tenantId,
      },
    });
  }

  async remove(id: string, tenantId: string) {
    const webhook = await prisma.webhook.findFirst({
      where: { id, tenantId },
    });

    if (!webhook) {
      throw new NotFoundError('Webhook');
    }

    await prisma.webhook.delete({ where: { id } });
  }

  async triggerEvent(tenantId: string, event: string, payload: Record<string, any>) {
    const webhooks = await prisma.webhook.findMany({
      where: {
        tenantId,
        active: true,
      },
    });

    const matchingWebhooks = webhooks.filter(
      (wh) => wh.events.includes(event) || wh.events.includes('*')
    );

    for (const webhook of matchingWebhooks) {
      await jobQueue.enqueue('WEBHOOK_DELIVERY', tenantId, {
        webhookId: webhook.id,
        url: webhook.url,
        secret: webhook.secret,
        event,
        payload,
      });
    }
  }

  async deliverPayload(url: string, secret: string, event: string, payload: Record<string, any>) {
    const body = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload,
    });

    const signature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-TaskFlow-Event': event,
          'X-TaskFlow-Signature': signature,
        },
        body,
        signal: AbortSignal.timeout(10000), // 10s timeout
      });

      return { success: response.ok, status: response.status };
    } catch (err: any) {
      console.error(`Webhook delivery failure to ${url}:`, err.message);
      return { success: false, error: err.message };
    }
  }
}

export const webhookService = new WebhookService();

