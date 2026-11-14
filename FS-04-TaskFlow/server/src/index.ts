import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/routes';
import workspaceRoutes from './modules/workspace/routes';
import projectRoutes from './modules/project/routes';
import boardRoutes from './modules/board/routes';
import issueRoutes from './modules/issue/routes';
import sprintRoutes from './modules/sprint/routes';
import commentRoutes from './modules/comment/routes';
import attachmentRoutes from './modules/attachment/routes';
import auditRoutes from './modules/audit/routes';
import webhookRoutes from './modules/webhook/routes';
import reportRoutes from './modules/report/routes';
import billingRoutes from './modules/billing/routes';
import { workflowService } from './modules/workflow/workflowService';
import { initializeWorkers } from './jobs/workers';
import prisma from './config/database';

initializeWorkers();

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    // allow all localhost and 127.0.0.1 or direct requests
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// static uploads
app.use('/uploads', express.static(path.resolve(config.upload.dir)));

// routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/v1/workflow-rules', (_req, res) => {
  res.json({ status: 'success', data: workflowService.getWorkflowRules() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/workspaces', workspaceRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/boards', boardRoutes);
app.use('/api/v1/issues', issueRoutes);
app.use('/api/v1/sprints', sprintRoutes);
app.use('/api/v1/comments', commentRoutes);
app.use('/api/v1/attachments', attachmentRoutes);
app.use('/api/v1/audit-logs', auditRoutes);
app.use('/api/v1/webhooks', webhookRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/billing', billingRoutes);

app.use(errorHandler);

app.listen(config.port, async () => {
  console.log(`Server running on port ${config.port}`);
  try {
    await prisma.$connect();
    console.log('Database connected successfully');

    const count = await prisma.tenant.count();
    if (count === 0) {
      console.log('Empty database detected. Auto-seeding initial demo data...');
      const { seedDatabase } = await import('./config/autoSeed');
      await seedDatabase();
      console.log('Demo data seeded successfully!');
    }
  } catch (err: any) {
    console.warn('Database note:', err.message);
  }
});

export default app;
