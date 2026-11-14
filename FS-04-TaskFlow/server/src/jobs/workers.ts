import { jobQueue, BaseJobData } from './queue';
import { webhookService } from '../modules/webhook/service';
import prisma from '../config/database';

export function initializeWorkers() {
  // 1. Webhook delivery worker
  jobQueue.registerHandler('WEBHOOK_DELIVERY', async (job: BaseJobData) => {
    const { url, secret, event, payload } = job.payload;
    console.log(`[Job ${job.id}] Dispatching webhook ${event} to ${url}`);
    await webhookService.deliverPayload(url, secret, event, payload);
  });

  // 2. Notification worker
  jobQueue.registerHandler('NOTIFICATION', async (job: BaseJobData) => {
    const { userId, title, message } = job.payload;
    console.log(`[Job ${job.id}] Processing notification for user ${userId}: "${title}" - ${message}`);
    // In production, dispatch via email or push notification service
  });

  // 3. Report generation worker
  jobQueue.registerHandler('REPORT_GENERATION', async (job: BaseJobData) => {
    const { projectId } = job.payload;
    console.log(`[Job ${job.id}] Generating analytics snapshot for project ${projectId}...`);

    const count = await prisma.issue.count({
      where: { projectId },
    });

    console.log(`[Job ${job.id}] Analytics generated: ${count} total issues processed.`);
  });

  console.log('Background workers initialized');
}

