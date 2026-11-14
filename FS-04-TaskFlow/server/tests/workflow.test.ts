import { describe, it, expect } from 'vitest';
import { workflowService } from '../src/modules/workflow/workflowService';
import { PLAN_CONFIGS } from '../src/modules/billing/types';

describe('Workflow Engine & Plan Limits', () => {
  it('should load default workflow transition rules', () => {
    const rules = workflowService.getWorkflowRules();
    expect(rules.length).toBeGreaterThan(0);

    const todoRule = rules.find((r) => r.fromColumnName === 'To Do');
    expect(todoRule).toBeDefined();
    expect(todoRule?.allowedTargetColumns).toContain('In Progress');
  });

  it('should verify Free plan enforces max 3 projects and 5 members', () => {
    const freePlan = PLAN_CONFIGS.FREE;
    expect(freePlan.limits.maxProjects).toBe(3);
    expect(freePlan.limits.maxMembers).toBe(5);
    expect(freePlan.priceMonthly).toBe(0);
  });

  it('should verify Pro plan provides higher limits and webhook capability', () => {
    const proPlan = PLAN_CONFIGS.PRO;
    expect(proPlan.limits.maxProjects).toBe(25);
    expect(proPlan.limits.webhooks).toBe(true);
    expect(proPlan.limits.customWorkflows).toBe(true);
  });
});

