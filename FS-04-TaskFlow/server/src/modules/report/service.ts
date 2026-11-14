import prisma from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { jobQueue } from '../../jobs/queue';

export class ReportService {
  async getProjectMetrics(projectId: string, tenantId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspace: { tenantId } },
      include: {
        issues: {
          include: { column: true },
        },
        sprints: true,
      },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    const totalIssues = project.issues.length;
    const completedIssues = project.issues.filter(
      (i) => i.column?.name.toLowerCase() === 'done'
    ).length;

    const bugIssues = project.issues.filter((i) => i.type === 'BUG').length;
    const storyIssues = project.issues.filter((i) => i.type === 'STORY').length;

    const totalStoryPoints = project.issues.reduce((acc, i) => acc + (i.storyPoints || 0), 0);
    const completedStoryPoints = project.issues
      .filter((i) => i.column?.name.toLowerCase() === 'done')
      .reduce((acc, i) => acc + (i.storyPoints || 0), 0);

    const completionRate = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

    return {
      projectId: project.id,
      projectName: project.name,
      projectKey: project.key,
      totalIssues,
      completedIssues,
      inProgressIssues: totalIssues - completedIssues,
      bugIssues,
      storyIssues,
      totalStoryPoints,
      completedStoryPoints,
      completionRate,
      generatedAt: new Date().toISOString(),
    };
  }

  async queueReportGeneration(projectId: string, tenantId: string, requestedByUserId: string) {
    const jobId = await jobQueue.enqueue('REPORT_GENERATION', tenantId, {
      projectId,
      requestedByUserId,
    });

    return { jobId, status: 'QUEUED' };
  }
}

export const reportService = new ReportService();

