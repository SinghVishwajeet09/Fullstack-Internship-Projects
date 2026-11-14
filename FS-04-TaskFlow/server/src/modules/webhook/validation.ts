import { z } from 'zod';

export const createWebhookSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  events: z.array(z.string()).min(1, 'Select at least one event'),
});

export const ALLOWED_WEBHOOK_EVENTS = [
  'issue.created',
  'issue.updated',
  'issue.moved',
  'issue.deleted',
  'sprint.created',
  'sprint.updated',
] as const;

export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;

