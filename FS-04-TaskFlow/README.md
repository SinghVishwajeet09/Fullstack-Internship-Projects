# TaskFlow — Multi-Tenant SaaS Project Management Platform

A high-performance, Jira-like multi-tenant project management platform where each organization gets its own isolated workspace with custom Kanban boards, agile sprints, role-based access control, webhooks, and Stripe subscription billing.

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph Client ["Client (React + TypeScript + Vite)"]
        UI[App UI / React Router]
        Store[Zustand Auth Store]
        DnD["Kanban Board (@dnd-kit)"]
        Modal[Issue Detail & Comments]
        BillingUI[Subscription & Usage UI]
    end

    subgraph Server ["API Server (Node.js + Express + TypeScript)"]
        AuthMid[Auth & Tenant Middleware]
        RoleMid[Role Guard Middleware]
        QuotaMid[Plan Limits Middleware]
        
        subgraph Modules ["Feature Modules"]
            AuthMod[Auth & Tenants]
            ProjMod[Workspaces & Projects]
            BoardMod[Boards & Columns]
            IssueMod[Issues & Sprints]
            CommentMod[Threaded Comments]
            AttMod[File Attachments]
            AuditMod[Audit Log Stream]
            WebMod[Outgoing Webhooks]
            BillMod[Stripe Billing]
        end

        Queue["Job Queue (BullMQ / In-Process Fallback)"]
        Workers[Background Workers]
    end

    subgraph Data ["Data & Storage Layer"]
        Postgres[(PostgreSQL via Prisma ORM)]
        Redis[(Redis Cache & Queue)]
        Uploads[Local / S3 Storage]
    end

    UI --> Store
    UI --> DnD
    DnD --> AuthMid
    Modal --> AuthMid
    BillingUI --> AuthMid

    AuthMid --> RoleMid
    RoleMid --> QuotaMid
    QuotaMid --> Modules

    Modules --> Postgres
    IssueMod --> Queue
    BillMod --> Queue
    Queue --> Workers
    Workers --> Redis
    AttMod --> Uploads
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, `@dnd-kit/core`, `@dnd-kit/sortable`, Zustand, Axios, Lucide React |
| **Backend** | Node.js, Express, TypeScript, Zod, Multer, bcryptjs, jsonwebtoken, Stripe SDK, ioredis |
| **Database & ORM** | PostgreSQL 16, Prisma ORM |
| **Background Processing** | Redis, BullMQ / Concurrent resilient worker queue |
| **Testing** | Vitest, Node testing environment |
| **DevOps & Containers** | Docker, Docker Compose, Nginx Alpine, GitHub Actions |

---

## Multi-Tenant Isolation Strategy

TaskFlow uses a **Shared Database with Tenant-Level Scoping (`tenant_id`)**.

1. **JWT Tenant Injection**: When a user logs in, their organization ID (`tenantId`) and role are encoded into their cryptographically signed JWT.
2. **Middleware Boundary**: The `authenticate` middleware extracts `req.tenantId` and `req.userRole` from the verified token.
3. **Database Query Isolation**: Every database operation filters through the tenant context. For example, issues are queried through `project.workspace.tenantId`, and workspaces filter by `tenantId`.
4. **Foreign Key Integrity**: Cascade deletes ensure that if an organization or workspace is removed, dependent projects, boards, and issues are purged cleanly without cross-tenant leaks.

---

## Role Permissions Matrix

| Capability | OWNER | ADMIN | MEMBER | VIEWER |
| :--- | :---: | :---: | :---: | :---: |
| Delete Workspace / Organization | Yes | No | No | No |
| Create / Edit Workspace | Yes | Yes | No | No |
| Manage Subscriptions & Billing | Yes | Yes | No | No |
| Register Webhooks & Columns | Yes | Yes | No | No |
| Create Projects & Sprints | Yes | Yes | Yes | No |
| Create, Edit & Move Issues | Yes | Yes | Yes | No |
| Post Comments & Attachments | Yes | Yes | Yes | No |
| View Boards, Sprints & Metrics | Yes | Yes | Yes | Yes |

---

## API Documentation

All API endpoints are prefixed with `/api/v1/`.

### Authentication & Tenant
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register new user and organization workspace |
| `POST` | `/auth/login` | Public | Sign in and receive JWT and refresh cookie |
| `POST` | `/auth/refresh` | Public | Rotate refresh token and get fresh access token |
| `POST` | `/auth/logout` | Authenticated | Invalidate refresh session |
| `GET` | `/auth/me` | Authenticated | Retrieve profile and tenant organizations |

### Workspaces & Projects
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/workspaces` | Authenticated | List all tenant workspaces |
| `POST` | `/workspaces` | Admin+ | Create a new workspace |
| `GET` | `/projects` | Authenticated | List projects (optional `?workspaceId=`) |
| `POST` | `/projects` | Member+ | Create project (enforces subscription quota) |
| `GET` | `/projects/:id` | Authenticated | Get project details, boards, and sprints |

### Boards, Columns & Issues
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/boards/:id` | Authenticated | Get board with columns and position-ordered issues |
| `POST` | `/boards/:id/columns` | Admin+ | Add column to Kanban board |
| `GET` | `/issues/project/:projectId` | Authenticated | List all issues in project |
| `POST` | `/issues` | Member+ | Create issue in column or backlog |
| `PATCH` | `/issues/:id` | Member+ | Edit title, priority, story points, type |
| `PATCH` | `/issues/:id/move` | Member+ | Drag-and-drop move (validates workflow rules) |
| `DELETE` | `/issues/:id` | Member+ | Delete issue |

### Discussion, Files & Audit Trail
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/comments/issue/:issueId` | Authenticated | Get threaded comments and replies |
| `POST` | `/comments/issue/:issueId` | Authenticated | Add comment or reply (`parentId`) |
| `POST` | `/attachments/issue/:issueId` | Authenticated | Upload multipart file attachment |
| `GET` | `/attachments/:id/download` | Authenticated | Download attached file |
| `GET` | `/audit-logs/recent` | Authenticated | Get recent organization-wide audit activity |
| `GET` | `/audit-logs/:entityType/:entityId` | Authenticated | Get chronological activity stream for an entity |

### Sprints, Webhooks, Reports & Stripe Billing
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/sprints/project/:projectId` | Authenticated | List sprints for a project |
| `POST` | `/sprints` | Member+ | Create a new sprint iteration |
| `PATCH` | `/sprints/:id` | Member+ | Start or complete a sprint |
| `GET` | `/webhooks` | Authenticated | List active outgoing webhooks |
| `POST` | `/webhooks` | Admin+ | Register webhook with HMAC secret |
| `POST` | `/webhooks/:id/test` | Admin+ | Dispatch test ping payload |
| `DELETE` | `/webhooks/:id` | Admin+ | Remove webhook endpoint |
| `GET` | `/reports/project/:projectId` | Authenticated | Get sprint velocity and completion metrics |
| `POST` | `/reports/project/:projectId/generate` | Authenticated | Queue background analytics report job |
| `GET` | `/billing/subscription` | Authenticated | Get current plan details and resource meters |
| `POST` | `/billing/checkout` | Admin+ | Create Stripe checkout session or simulate upgrade |
| `POST` | `/billing/webhook` | Stripe | Handle Stripe subscription webhooks |

---

## Quickstart Guide

### Prerequisites
* **Node.js**: v20 or higher
* **PostgreSQL**: Local instance or Docker
* **Redis**: (Optional, system falls back to in-memory queue if offline)

### Option 1: Run with Docker Compose (Recommended)
```bash
# Clone the repository
git clone <your-repo-url>
cd "Multi Tenant SAAS project"

# Launch all 4 services (Postgres, Redis, Backend, Frontend)
docker-compose up --build
```
* Frontend will be accessible at: `http://localhost:80`
* Backend API will be accessible at: `http://localhost:4000/api/health`

---

### Option 2: Local Development Setup

#### 1. Backend Server Setup
```bash
cd server

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Run database migrations and generate Prisma client
npx prisma migrate dev --name init
npx prisma generate

# Seed sample organizations, users, and Kanban boards
npm run db:seed

# Start development server
npm run dev
```

The server starts on `http://localhost:4000`.

#### Seed Accounts Available:
* **Acme Corp (Pro Plan)**:
  * Owner: `alice@acme.com` / `password123`
  * Admin: `bob@acme.com` / `password123`
  * Member: `carol@acme.com` / `password123`
* **Startup Inc (Free Plan)**:
  * Owner: `dave@startup.io` / `password123`

#### 2. Frontend Setup
```bash
cd client

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running the Test Suite

Unit and integration tests are powered by **Vitest**:
```bash
cd server
npm test
```

Tests cover:
* Authentication schema validation and bcrypt password hashing
* JWT signing, tenant claims extraction, and decoding
* Role-based access control permission hierarchy (`requireRole`)
* Workflow engine state transition rules
* Subscription plan quotas and limits definitions

### Observed Test & Build Metrics
* **Vitest Suite (`server`)**: 3 test files, **12/12 tests passing** (`permissions.test.ts`, `workflow.test.ts`, `auth.test.ts`).
* **Frontend Production Bundle (`client`)**: `vite build` compiles 2,215 modules in ~4.2s (`dist/assets/index-*.js` ~140 kB gzipped).

---

## Repository Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI/CD pipeline
├── client/                    # React + TypeScript + Vite SPA
│   ├── src/components/        # Kanban board, Issue modal, AppLayout
│   ├── src/pages/             # Dashboard, BoardView, Billing, Settings, Auth
│   └── Dockerfile             # Multi-stage Nginx production image
├── server/                    # Node.js + Express + Prisma REST API
│   ├── prisma/                # PostgreSQL schema and seed scripts
│   ├── src/modules/           # Modular domain services & routes
│   ├── src/jobs/              # BullMQ / in-memory fallback workers
│   ├── tests/                 # Vitest unit & integration tests
│   └── Dockerfile             # Multi-stage Node.js production image
├── docker-compose.yml         # Full 4-service orchestration
├── PHASES.md                  # Phase-wise engineering tracker
├── PRESENTATION.md            # 10-minute final presentation outline
└── REFLECTION.md              # Individual engineering reflection
```

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every commit:
1. Provisions Ubuntu runners with a live PostgreSQL 16 container.
2. Performs TypeScript compile checks (`tsc --noEmit`) on both server and client.
3. Executes the full Vitest integration suite.
4. Builds production artifacts (`dist/` for Express and Vite).
5. Validates Docker image containerization.

