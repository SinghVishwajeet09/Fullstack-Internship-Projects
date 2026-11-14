import crypto from 'crypto';
import Redis from 'ioredis';
import { config } from '../config';

export type JobType = 'NOTIFICATION' | 'REPORT_GENERATION' | 'WEBHOOK_DELIVERY';

export interface BaseJobData {
  id: string;
  type: JobType;
  tenantId: string;
  createdAt: string;
  payload: Record<string, any>;
}

type JobHandler = (job: BaseJobData) => Promise<void>;

class JobQueue {
  private redis: Redis | null = null;
  private isRedisConnected = false;
  private inMemoryQueue: BaseJobData[] = [];
  private handlers: Map<JobType, JobHandler> = new Map();
  private isProcessing = false;

  constructor() {
    this.initRedis();
  }

  private initRedis() {
    try {
      this.redis = new Redis(config.redis.url, {
        maxRetriesPerRequest: 1,
        retryStrategy: () => null, // don't spam if redis is not running
        enableOfflineQueue: false,
      });

      this.redis.on('connect', () => {
        this.isRedisConnected = true;
        console.log('Redis connected for background jobs');
      });

      this.redis.on('error', () => {
        if (this.isRedisConnected) {
          console.warn('Redis connection lost, falling back to in-process queue');
        }
        this.isRedisConnected = false;
      });
    } catch {
      this.isRedisConnected = false;
    }
  }

  registerHandler(type: JobType, handler: JobHandler) {
    this.handlers.set(type, handler);
  }

  async enqueue(type: JobType, tenantId: string, payload: Record<string, any>) {
    const job: BaseJobData = {
      id: crypto.randomUUID(),
      type,
      tenantId,
      createdAt: new Date().toISOString(),
      payload,
    };

    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.rpush('taskflow:jobs', JSON.stringify(job));
        return job.id;
      } catch (err) {
        console.warn('Failed to push job to Redis, using in-memory queue fallback', err);
      }
    }

    // In-memory queue fallback
    this.inMemoryQueue.push(job);
    this.triggerProcessing();
    return job.id;
  }

  private async triggerProcessing() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    while (this.inMemoryQueue.length > 0) {
      const job = this.inMemoryQueue.shift();
      if (!job) break;

      const handler = this.handlers.get(job.type);
      if (handler) {
        try {
          await handler(job);
        } catch (err) {
          console.error(`Error processing job ${job.id} (${job.type}):`, err);
        }
      }
    }

    this.isProcessing = false;
  }
}

export const jobQueue = new JobQueue();

