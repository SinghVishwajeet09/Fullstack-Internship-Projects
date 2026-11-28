# Learnova 14-Day Development Roadmap

This roadmap documents the architectural milestones, deliverables, and engineering phases designed to build and scale Learnova across a 14-day production development cycle.

---

```mermaid
flowchart TD
    Phase1["Sprint 1: Architecture & Data Modeling\n(Days 1 - 3)"]
    Phase2["Sprint 2: Auth, Course CRUD & Player\n(Days 4 - 6)"]
    Phase3["Sprint 3: Video Pipelines & LiveKit\n(Days 7 - 9)"]
    Phase4["Sprint 4: Quizzes, Certs & Stripe\n(Days 10 - 11)"]
    Phase5["Sprint 5: Dashboards, Polish & Hardening\n(Days 12 - 14)"]

    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase3 --> Phase4
    Phase4 --> Phase5
```

---

## 🗓️ Phase Breakdown

### Sprint 1: Foundation, Infrastructure & Data Models (Days 1 – 3)
- **Day 1**: System architecture design, database schema definition in Prisma (PostgreSQL), and Docker Compose orchestration setup.
- **Day 2**: Express application scaffolding, TypeScript configuration, and database migration pipeline.
- **Day 3**: Seed scripts for realistic demo data (users across 3 roles, courses, modules, lessons, quizzes, and live classes).

### Sprint 2: Authentication, Course Discovery & Player (Days 4 – 6)
- **Day 4**: JWT authentication, bcrypt password hashing, and role-based route middleware (`STUDENT`, `INSTRUCTOR`, `ADMIN`).
- **Day 5**: Frontend client setup (React + Vite + Tailwind CSS design system) and responsive Navigation/Footer layouts.
- **Day 6**: Course catalog with search, category filtering, sorting, and full course detail views with syllabus breakdowns.

### Sprint 3: Video Pipelines & LiveKit Live Classrooms (Days 7 – 9)
- **Day 7**: Video upload handling with Multer and storage abstraction (local storage vs. CloudFront CDN).
- **Day 8**: Video transcoding pipelines (FFmpeg / HLS manifest generation with BullMQ queue architecture).
- **Day 9**: LiveKit WebRTC server SDK integration, token generation, and real-time interactive classroom interface with synchronized chat.

### Sprint 4: Quizzes, PDF Certificates & Payments (Days 10 – 11)
- **Day 10**: Interactive quiz player with multiple-choice submission, automated grading, explanations, and progress updates.
- **Day 11**: Automated high-res PDF certificate generation with PDFKit and Stripe test-mode payment workflows.

### Sprint 5: Analytics, Administration & QA Hardening (Days 12 – 14)
- **Day 12**: Instructor Studio dashboard with Chart.js revenue trend graphs and curriculum creation flows.
- **Day 13**: Admin console for platform metrics, user directory, and instructor account approval controls.
- **Day 14**: End-to-end integration testing, static analysis, performance checks, and production documentation.
