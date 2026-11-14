import prisma from '../../config/database';
import { ValidationError } from '../../utils/errors';

export interface WorkflowRule {
  fromColumnName: string;
  allowedTargetColumns: string[];
  requireAssignee?: boolean;
}

const DEFAULT_WORKFLOW_RULES: WorkflowRule[] = [
  {
    fromColumnName: 'To Do',
    allowedTargetColumns: ['In Progress', 'Done'],
  },
  {
    fromColumnName: 'In Progress',
    allowedTargetColumns: ['In Review', 'To Do', 'Done'],
    requireAssignee: true,
  },
  {
    fromColumnName: 'In Review',
    allowedTargetColumns: ['Done', 'In Progress'],
  },
  {
    fromColumnName: 'Done',
    allowedTargetColumns: ['In Progress', 'To Do'],
  },
];

export class WorkflowService {
  async validateTransition(issueId: string, targetColumnId: string): Promise<boolean> {
    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
      include: {
        column: true,
      },
    });

    if (!issue || !issue.column) {
      return true;
    }

    const targetColumn = await prisma.boardColumn.findUnique({
      where: { id: targetColumnId },
    });

    if (!targetColumn) {
      throw new ValidationError('Invalid target column');
    }

    if (issue.columnId === targetColumnId) {
      return true;
    }

    const matchingRule = DEFAULT_WORKFLOW_RULES.find(
      (r) => r.fromColumnName.toLowerCase() === issue.column!.name.toLowerCase()
    );

    if (matchingRule) {
      const isAllowed = matchingRule.allowedTargetColumns.some(
        (target) => target.toLowerCase() === targetColumn.name.toLowerCase()
      );

      if (!isAllowed) {
        throw new ValidationError(
          `Workflow policy prevents transitioning from "${issue.column.name}" to "${targetColumn.name}". Allowed targets: ${matchingRule.allowedTargetColumns.join(', ')}`
        );
      }

      if (matchingRule.requireAssignee && !issue.assigneeId) {
        throw new ValidationError(
          `An assignee is required before moving this issue into "${targetColumn.name}"`
        );
      }
    }

    return true;
  }

  getWorkflowRules() {
    return DEFAULT_WORKFLOW_RULES;
  }
}

export const workflowService = new WorkflowService();

