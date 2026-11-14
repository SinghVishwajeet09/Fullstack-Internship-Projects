import { z } from 'zod';

export const createIssueSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  type: z.enum(['TASK', 'BUG', 'STORY', 'EPIC']).default('TASK'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  projectId: z.string().uuid(),
  columnId: z.string().uuid().optional(),
  sprintId: z.string().uuid().optional(),
  assigneeId: z.string().uuid().optional(),
  storyPoints: z.number().int().min(0).max(100).optional(),
});

export const updateIssueSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  type: z.enum(['TASK', 'BUG', 'STORY', 'EPIC']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  columnId: z.string().uuid().optional().nullable(),
  sprintId: z.string().uuid().optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable(),
  storyPoints: z.number().int().min(0).max(100).optional().nullable(),
  position: z.number().int().min(0).optional(),
});

export const moveIssueSchema = z.object({
  columnId: z.string().uuid(),
  position: z.number().int().min(0),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
export type MoveIssueInput = z.infer<typeof moveIssueSchema>;

