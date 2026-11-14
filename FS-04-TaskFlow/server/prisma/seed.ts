import { PrismaClient, Role, IssueType, IssuePriority, SprintStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // clean up existing data
  await prisma.auditLog.deleteMany();
  await prisma.issueLabel.deleteMany();
  await prisma.label.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.boardColumn.deleteMany();
  await prisma.board.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.project.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.webhook.deleteMany();
  await prisma.tenantUser.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // create tenants
  const acmeCorp = await prisma.tenant.create({
    data: {
      name: 'Acme Corporation',
      slug: 'acme-corp',
      plan: 'PRO',
    },
  });

  const startupInc = await prisma.tenant.create({
    data: {
      name: 'Startup Inc',
      slug: 'startup-inc',
      plan: 'FREE',
    },
  });

  // create users
  const alice = await prisma.user.create({
    data: {
      email: 'alice@acme.com',
      passwordHash,
      fullName: 'Alice Johnson',
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@acme.com',
      passwordHash,
      fullName: 'Bob Smith',
    },
  });

  const carol = await prisma.user.create({
    data: {
      email: 'carol@acme.com',
      passwordHash,
      fullName: 'Carol Williams',
    },
  });

  const dave = await prisma.user.create({
    data: {
      email: 'dave@startup.io',
      passwordHash,
      fullName: 'Dave Brown',
    },
  });

  // assign users to tenants
  await prisma.tenantUser.createMany({
    data: [
      { tenantId: acmeCorp.id, userId: alice.id, role: Role.OWNER },
      { tenantId: acmeCorp.id, userId: bob.id, role: Role.ADMIN },
      { tenantId: acmeCorp.id, userId: carol.id, role: Role.MEMBER },
      { tenantId: startupInc.id, userId: dave.id, role: Role.OWNER },
    ],
  });

  // acme workspace and project
  const acmeWorkspace = await prisma.workspace.create({
    data: {
      name: 'Engineering',
      description: 'Main engineering workspace',
      tenantId: acmeCorp.id,
    },
  });

  const webApp = await prisma.project.create({
    data: {
      name: 'Web Application',
      key: 'WEB',
      description: 'Customer-facing web application',
      workspaceId: acmeWorkspace.id,
    },
  });

  const mobileApp = await prisma.project.create({
    data: {
      name: 'Mobile App',
      key: 'MOB',
      description: 'iOS and Android mobile application',
      workspaceId: acmeWorkspace.id,
    },
  });

  // board with columns
  const mainBoard = await prisma.board.create({
    data: {
      name: 'Sprint Board',
      projectId: webApp.id,
    },
  });

  const todoCol = await prisma.boardColumn.create({
    data: { name: 'To Do', position: 0, color: '#94a3b8', boardId: mainBoard.id },
  });
  const inProgressCol = await prisma.boardColumn.create({
    data: { name: 'In Progress', position: 1, color: '#3b82f6', boardId: mainBoard.id },
  });
  const reviewCol = await prisma.boardColumn.create({
    data: { name: 'In Review', position: 2, color: '#f59e0b', boardId: mainBoard.id },
  });
  const doneCol = await prisma.boardColumn.create({
    data: { name: 'Done', position: 3, color: '#22c55e', boardId: mainBoard.id },
  });

  // sprint
  const sprint1 = await prisma.sprint.create({
    data: {
      name: 'Sprint 1',
      goal: 'Set up authentication and user management',
      status: SprintStatus.ACTIVE,
      startDate: new Date('2026-11-01'),
      endDate: new Date('2026-11-15'),
      projectId: webApp.id,
    },
  });

  // labels
  const bugLabel = await prisma.label.create({
    data: { name: 'bug', color: '#ef4444' },
  });
  const featureLabel = await prisma.label.create({
    data: { name: 'feature', color: '#8b5cf6' },
  });
  const urgentLabel = await prisma.label.create({
    data: { name: 'urgent', color: '#f97316' },
  });

  // issues
  const issues = [
    {
      title: 'Set up user authentication flow',
      description: 'Implement login, registration, and password reset.',
      type: IssueType.STORY,
      priority: IssuePriority.HIGH,
      position: 0,
      storyPoints: 8,
      projectId: webApp.id,
      columnId: inProgressCol.id,
      sprintId: sprint1.id,
      assigneeId: alice.id,
      reporterId: alice.id,
    },
    {
      title: 'Design dashboard layout',
      description: 'Create the main dashboard wireframe and implement the base layout.',
      type: IssueType.TASK,
      priority: IssuePriority.MEDIUM,
      position: 1,
      storyPoints: 5,
      projectId: webApp.id,
      columnId: todoCol.id,
      sprintId: sprint1.id,
      assigneeId: bob.id,
      reporterId: alice.id,
    },
    {
      title: 'Fix header overlap on mobile',
      description: 'The navigation header overlaps content on screens smaller than 768px.',
      type: IssueType.BUG,
      priority: IssuePriority.URGENT,
      position: 2,
      storyPoints: 2,
      projectId: webApp.id,
      columnId: reviewCol.id,
      sprintId: sprint1.id,
      assigneeId: carol.id,
      reporterId: bob.id,
    },
    {
      title: 'Write API documentation',
      description: 'Document all REST endpoints with request/response examples.',
      type: IssueType.TASK,
      priority: IssuePriority.LOW,
      position: 3,
      projectId: webApp.id,
      columnId: todoCol.id,
      reporterId: alice.id,
    },
    {
      title: 'Implement role-based access control',
      description: 'Add middleware to enforce Owner/Admin/Member/Viewer permissions on all routes.',
      type: IssueType.STORY,
      priority: IssuePriority.HIGH,
      position: 0,
      storyPoints: 13,
      projectId: webApp.id,
      columnId: doneCol.id,
      sprintId: sprint1.id,
      assigneeId: alice.id,
      reporterId: alice.id,
    },
  ];

  for (const issueData of issues) {
    const issue = await prisma.issue.create({ data: issueData });

    if (issueData.type === IssueType.BUG) {
      await prisma.issueLabel.create({
        data: { issueId: issue.id, labelId: bugLabel.id },
      });
    }
    if (issueData.priority === IssuePriority.URGENT) {
      await prisma.issueLabel.create({
        data: { issueId: issue.id, labelId: urgentLabel.id },
      });
    }
  }

  // startup inc workspace
  const startupWorkspace = await prisma.workspace.create({
    data: {
      name: 'Product',
      description: 'Product development workspace',
      tenantId: startupInc.id,
    },
  });

  await prisma.project.create({
    data: {
      name: 'MVP',
      key: 'MVP',
      description: 'Minimum viable product',
      workspaceId: startupWorkspace.id,
    },
  });

  console.log('Seed data created successfully');
  console.log(`  Tenants: ${acmeCorp.name}, ${startupInc.name}`);
  console.log(`  Users: alice@acme.com, bob@acme.com, carol@acme.com, dave@startup.io`);
  console.log(`  Password for all users: password123`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

