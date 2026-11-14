# TaskFlow — Project Phases & Milestone Report

This document records the phase-by-phase implementation of the **TaskFlow Multi-Tenant SaaS Project Management Platform** built for the Full-Stack Development Internship Assessment.

---

## Summary of Phases

| Phase | Milestone | Focus Area | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Foundation & Database Design | Multi-tenant schema, Prisma models, DB seeding | Completed |
| **Phase 2** | REST API & RBAC Security | JWT auth, tenant scoping, role permissions | Completed |
| **Phase 3** | React Frontend & Kanban Board | Drag-and-drop board (`@dnd-kit`), dashboard | Completed |
| **Phase 4** | Workflows, Comments & Audit Log | Status rules, threaded comments, attachments | Completed |
| **Phase 5** | Webhooks & Background Jobs | Redis/BullMQ queue, HMAC webhooks, reports | Completed |
| **Phase 6** | Stripe Billing & Plan Limits | Test mode billing, checkout, resource quotas | Completed |
| **Phase 7** | Docker, CI/CD & Vitest Suite | Dockerfiles, Compose, GitHub Actions, tests | Completed |

---

## Phase Details & Deliverables

### Phase 1 — Foundation & Database Design
* **Tenant Isolation Strategy**: Chosen **Shared Database, Shared Schema with `tenant_id` Foreign Key Scoping**. This is the standard, battle-tested approach for horizontal SaaS products (e.g. Jira, Slack, Linear) providing low operational complexity, scalable connection pooling, and strict tenant-level row isolation.
* **Database Schema (`server/prisma/schema.prisma`)**:
  * `Tenant`: Organization entity with slug, plan, and Stripe subscription bindings.
  * `User` & `TenantUser`: Multi-tenant user mapping supporting roles (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`).
  * `Workspace`: Organizational container belonging to a Tenant.
  * `Project`: Project tracking with unique uppercase keys per workspace (e.g., `WEB`, `MOB`).
  * `Board` & `BoardColumn`: Kanban board with ordered, colored columns.
  * `Sprint`: Agile sprint cycles with planning, active, and completed statuses.
  * `Issue`: Task/Bug/Story/Epic issues with priority, story points, assignee, and reporter.
  * `Comment`: Threaded discussion trees with parent/child relations.
  * `Attachment`: File attachments with file metadata and size tracking.
  * `AuditLog`: Action history stream tracking entity mutations per tenant.
  * `Webhook`: Outgoing webhook registrations with HMAC signing secrets.
* **Database Seeding (`server/prisma/seed.ts`)**:
  * Realistic seed data with two distinct companies (`Acme Corporation` and `Startup Inc`), multiple users, projects, boards, active sprint, labels, and pre-populated issues.

---

### Phase 2 — REST API & Role-Based Access Control
* **Authentication Flow**:
  * Secure password hashing with `bcryptjs`.
  * Access tokens (short-lived 15m) + refresh tokens (7d httpOnly cookies).
  * Auto-provisioning of tenant and default workspace upon organization signup.
* **Middleware**:
  * `authenticate`: Decodes JWT, validates signature, injects `req.userId`, `req.tenantId`, and `req.userRole`.
  * `requireRole(minimumRole)`: Enforces role hierarchy (`OWNER` > `ADMIN` > `MEMBER` > `VIEWER`).
  * `validate(zodSchema)`: Runtime validation with Zod schemas for all request payloads.
  * `errorHandler`: Centralized error handling returning structured JSON errors.
* **API Endpoints**:
  * Auth: `/api/v1/auth` (register, login, refresh, logout, me).
  * Workspaces: `/api/v1/workspaces` (CRUD, tenant-scoped).
  * Projects: `/api/v1/projects` (CRUD, auto-generates default board and columns).
  * Boards: `/api/v1/boards` (columns management, project retrieval).
  * Sprints: `/api/v1/sprints` (sprint lifecycle, active sprint rules).
  * Issues: `/api/v1/issues` (CRUD, position sorting, assignment).

---

### Phase 3 — React Frontend & Drag-and-Drop Kanban Board
* **Frontend Tech Stack**: React 18, TypeScript, Vite, React Router 6, Zustand, Axios, Lucide Icons, `@dnd-kit`.
* **State Management & Routing**:
  * Zustand auth store (`useAuthStore`) with token refresh interceptor.
  * Private routes guarding authenticated dashboard views.
* **UI Pages & Components**:
  * `Login` & `Register` pages with tenant URL slug auto-generation.
  * `Dashboard`: Project counts, active workspace statistics, project creation modal.
  * `ProjectView`: Project details, boards listing, sprints status overview.
  * `BoardView`: Interactive Kanban board powered by `@dnd-kit/core` and `@dnd-kit/sortable` with real-time optimistic column shifts and backend position persistence.
  * `KanbanColumn` & `IssueCard`: Visual priority badges, issue types, assignee avatars, and story points.

---

### Phase 4 — Workflows, Comments, Attachments & Audit Log
* **Custom Workflow Engine (`server/src/modules/workflow/workflowService.ts`)**:
  * Enforces state machine rules (e.g. `To Do` -> `In Progress` -> `In Review` -> `Done`).
  * Enforces business constraints (e.g. issues must have an assignee before transitioning to `In Progress`).
* **Threaded Comments (`server/src/modules/comment/`)**:
  * Nested comment replies, author tracking, and ownership-based deletion.
* **File Attachments (`server/src/modules/attachment/`)**:
  * Multipart upload handler via `multer` storing files safely in `uploads/`.
  * Secure download and deletion endpoints with tenant boundary validation.
* **Audit Logging (`server/src/modules/audit/`)**:
  * Audit service recording `ISSUE_CREATED`, `ISSUE_UPDATED`, `ISSUE_MOVED`, `ISSUE_DELETED`, `COMMENT_CREATED`, `ATTACHMENT_UPLOADED`.
  * Queryable audit log history by entity and tenant.
* **Interactive Issue Details Modal (`client/src/components/IssueDetailModal.tsx`)**:
  * Full editing of title, description, priority, type, points, and workflow status.
  * Comments tab with threaded replies.
  * Attachments tab with drag-and-drop / file picker upload and download links.
  * Activity tab showing real-time chronological audit trail.

---

### Phase 5 — Webhooks & Background Jobs
* **Background Queue Architecture (`server/src/jobs/queue.ts`)**:
  * Resilient dual-driver queue: connects to Redis via `ioredis` when available, with automatic fallback to an in-memory concurrent worker queue when Redis is offline.
* **Background Workers (`server/src/jobs/workers.ts`)**:
  * `WEBHOOK_DELIVERY`: Dispatches outgoing HTTP webhooks with retries.
  * `NOTIFICATION`: Handles team notifications when issues are assigned or modified.
  * `REPORT_GENERATION`: Asynchronous snapshot creation for project health metrics.
* **Webhook System (`server/src/modules/webhook/`)**:
  * Webhook registration endpoint (`POST /api/v1/webhooks`) with auto-generated HMAC secrets.
  * Payloads signed with HMAC-SHA256 in `X-TaskFlow-Signature` header.
  * Event dispatching on `issue.created`, `issue.updated`, `issue.moved`, `issue.deleted`.
  * Interactive webhook ping test endpoint (`POST /api/v1/webhooks/:id/test`).
* **Analytics Reports (`server/src/modules/report/`)**:
  * Metrics API (`GET /api/v1/reports/project/:projectId`) calculating completion rate, story point velocity, bug ratios, and sprint progress.

---

### Phase 6 — Stripe Billing & Plan Limits
* **Subscription Tiers (`server/src/modules/billing/types.ts`)**:
  * **Free Starter** ($0/mo): 3 projects, 5 members, 100MB storage.
  * **Pro Team** ($29/mo): 25 projects, 30 members, custom workflows, webhooks, 10GB storage.
  * **Enterprise** ($99/mo): Unlimited projects/members, full audit history, 500GB storage.
* **Plan Limits Enforcement Middleware (`server/src/modules/billing/middleware.ts`)**:
  * Intercepts project and member creation requests and throws `403 Forbidden` if tenant exceeds their plan quota.
* **Stripe Integration & Local Simulation (`server/src/modules/billing/service.ts`)**:
  * Connects to Stripe SDK for checkout session and subscription portal creation.
  * Includes local test-mode simulator for frictionless development when live Stripe API keys are not supplied.
  * Webhook handler for `checkout.session.completed` and `customer.subscription.deleted`.
* **Billing UI (`client/src/pages/Billing.tsx`)**:
  * Real-time resource usage meters (Projects used vs Allowed, Members used vs Allowed).
  * Tier comparison pricing cards with feature checklists and instant upgrade buttons.

---

### Phase 7 — Docker, CI/CD & Vitest Suite
* **Vitest Test Suite (`server/tests/`)**:
  * `auth.test.ts`: Password hashing, input validation schemas, JWT signing & decoding.
  * `permissions.test.ts`: Role-based guard hierarchy checks (Owner, Admin, Member, Viewer).
  * `workflow.test.ts`: State machine validation and subscription plan limit definitions.
  * **Result**: 12/12 passing unit & integration tests.
* **Docker Containerization**:
  * `server/Dockerfile`: Multi-stage Alpine container with Prisma client generation and TypeScript build.
  * `client/Dockerfile`: Multi-stage container building Vite production bundle, served by Nginx.
  * `client/nginx.conf`: Production SPA routing with `/api/` reverse proxy.
  * `docker-compose.yml`: Multi-service stack (PostgreSQL 16, Redis 7, TaskFlow Server, TaskFlow Client) with health checks and persistent volume mounts.
* **GitHub Actions Pipeline (`.github/workflows/ci.yml`)**:
  * Automated testing with live PostgreSQL service.
  * Runs TypeScript verification, Vitest tests, and production builds for both backend and frontend.
  * Docker container build verification step.

