# Learnova System Architecture

## High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph Clients["Frontend Clients (React + Vite + Tailwind)"]
        SPA["Learnova Single Page Application\n(Port 5173 / Port 80 Nginx)"]
        Player["Adaptive HLS Video Player"]
        LiveRoom["LiveKit Room & Real-time Chat"]
    end

    subgraph CDN["Video & Media Delivery"]
        CF["CloudFront CDN / Static Delivery"]
        Storage["Storage Engine (Local Uploads / S3)"]
    end

    subgraph API["Backend API Layer (Node.js + Express + TypeScript)"]
        Router["Express REST API (Port 5000)"]
        AuthMiddleware["JWT & RBAC Middleware"]
        VideoService["FFmpeg / Transcoder Service"]
        CertService["PDFKit Certificate Engine"]
        PaymentService["Stripe Test Mode Service"]
        LKService["LiveKit SDK Token Service"]
    end

    subgraph Background["Asynchronous Workflows"]
        Redis[("Redis (Port 6379)")]
        BullMQ["BullMQ Worker Queues"]
    end

    subgraph External["Third-Party Providers"]
        LiveKitCloud["LiveKit WebRTC Cloud"]
        StripeAPI["Stripe Payment Gateway"]
    end

    subgraph Database["Relational Storage"]
        PG[("PostgreSQL 16+ (Port 5432)")]
        Prisma["Prisma ORM Client"]
    end

    SPA -->|REST API Requests| Router
    Player -->|Stream .m3u8 & Segments| CF
    CF --> Storage
    LiveRoom -->|WebRTC Media & Audio| LiveKitCloud

    Router --> AuthMiddleware
    Router --> VideoService
    Router --> CertService
    Router --> PaymentService
    Router --> LKService
    Router --> Prisma

    VideoService --> Storage
    VideoService --> BullMQ
    BullMQ --> Redis
    LKService -.-> LiveKitCloud
    PaymentService -.-> StripeAPI

    Prisma --> PG
```

---

## 🏛️ Layered Component Structure

### 1. Presentation Layer (`client/`)
- Built with **React 18**, **TypeScript**, and **Tailwind CSS**.
- Follows a modular component hierarchy:
  - `components/`: Shell navigation, footers, modal dialogs, and reusable alerts.
  - `pages/`: Feature-oriented views separated by route (Catalog, Course Detail, Video/Quiz Player, Live Class, Dashboards).
  - `context/`: Centralized `AuthContext` managing JWT token persistence, active user profiles, and session rehydration.
  - `services/api.ts`: Strongly typed REST client encapsulating all backend endpoints.

### 2. Application & API Layer (`server/src/`)
- **Express.js with TypeScript** organized under strict architectural separation:
  - `controllers/`: Handles HTTP request decoding, validation, and JSON response serialization.
  - `middleware/`: Centralized authentication (`authenticate`), role-based authorization (`authorize`), and global error handling (`errorHandler`).
  - `services/`: Business logic decoupled from HTTP handlers:
    - `videoProcessingService.ts`: Storage abstraction and adaptive HLS manifest generation.
    - `livekitService.ts`: Room token generation with publisher/subscriber permission grants.
    - `certificateService.ts`: High-res vector PDF generation using PDFKit.
    - `paymentService.ts`: Stripe payment intent creation and simulation fallback.

### 3. Data & Persistence Layer (`server/prisma/`)
- Relational schema modeled in PostgreSQL via **Prisma ORM**:
  - `User`, `Profile`: Identity and profile information.
  - `Course`, `Category`, `Module`, `Lesson`: Core curriculum hierarchy.
  - `Enrollment`, `LessonProgress`: Granular student progress tracking.
  - `Quiz`, `Question`, `Option`, `QuizAttempt`: Automated grading and score recording.
  - `LiveClass`, `ChatMessage`: WebRTC conference sessions and synchronized chat history.
  - `Certificate`: Tamper-evident completion records with unique verification codes.
  - `Transaction`: Multi-party accounting capturing student payments and instructor net payouts.
