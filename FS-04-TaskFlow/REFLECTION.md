# Intern Reflection Report

**Intern Name:** Vishwajeet Singh  
**Project:** TaskFlow Multi-Tenant SaaS Project Management Platform  
**Track:** FS-04 (Sprint 1)  
**Specialization:** Full-Stack Development  
**Assessment:** Final Capstone Evaluation  

---

## 1. Technical Areas Owned

During this project, I took full end-to-end ownership across both backend and frontend layers:

1. **Multi-Tenant Relational Schema Design**:
   * Designed the database schema in Prisma ORM ensuring strict `tenantId` relationships across workspaces, projects, boards, sprints, issues, comments, attachments, and audit trails.
   * Authored database seeding scripts with realistic data for multiple organizations (`Acme Corporation`, `Startup Inc`) and role hierarchies.

2. **Secure Authentication & RBAC Engine**:
   * Implemented JWT access tokens and HttpOnly refresh cookies with token rotation.
   * Engineered hierarchical role-based access control (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`) via declarative Express middleware.

3. **Kanban Board & Frontend Architecture**:
   * Built the client application using React 18, TypeScript, and Vite.
   * Implemented interactive drag-and-drop Kanban functionality with `@dnd-kit`, handling optimistic updates and coordinate tracking.
   * Built the comprehensive `IssueDetailModal` with threaded comments, file attachments, and real-time audit logs.

4. **Background Jobs, Webhooks & Stripe Billing**:
   * Built a resilient background worker system supporting both Redis and an in-memory queue fallback.
   * Integrated HMAC-SHA256 signed webhook dispatching for external system integrations.
   * Integrated Stripe billing in test mode with plan limit enforcement middleware that blocks resource creation when quotas are exceeded.

5. **Containerization & CI/CD**:
   * Configured multi-stage Dockerfiles for Node.js and Nginx Alpine, Docker Compose multi-container stack, and GitHub Actions continuous integration workflow.

---

## 2. Key Learnings & Technical Growth

### Deep Understanding of Multi-Tenant SaaS
Before this project, multi-tenancy seemed like a vague architectural concept. Implementing it hands-on clarified the trade-offs between shared schemas vs database-per-tenant. I learned how crucial it is to enforce tenant filtering at the ORM layer on every single read, write, and delete, and how a missed filter could lead to critical cross-tenant data leaks.

### State Machine Validation & Workflow Engines
Building the workflow transition engine gave me an appreciation for domain modeling. Instead of allowing arbitrary column moves, restricting transitions based on current status and requiring assignments before starting work mirrored real enterprise platforms like Jira.

### Defensive Engineering & Offline Resilience
One of the most rewarding patterns implemented was graceful degradation:
* If Redis is running, the queue uses Redis; if not, it falls back to an in-memory event-driven worker queue without crashing.
* If Stripe API keys are provided, it generates real checkout sessions; if not, it provides a transparent local simulation mode for developers.
This approach makes software delightful to develop on and effortless to evaluate.

---

## 3. Challenges Encountered & Resolutions

* **Challenge**: TypeScript type mismatches between Express Request extensions and custom auth properties.
  * *Resolution*: Created declaration merging in `express.d.ts` / auth middleware defining typed `userId`, `tenantId`, and `userRole`.
* **Challenge**: Drag-and-drop reordering causing jumpy UI when dropping items into empty columns.
  * *Resolution*: Utilized `@dnd-kit`'s `closestCorners` collision detection with pointer sensors and explicit empty column droppable drop zones.
* **Challenge**: Enforcing subscription limits without scattering counting logic across every controller.
  * *Resolution*: Built a reusable `enforcePlanLimit(resource)` middleware that queries tenant resource counts and terminates requests early with `403 Forbidden` if quotas are exceeded.

---

## 4. Conclusion
Building TaskFlow from scratch provided comprehensive, production-grade experience with modern full-stack development, multi-tenant database design, event-driven background processing, container orchestration, and continuous integration.

