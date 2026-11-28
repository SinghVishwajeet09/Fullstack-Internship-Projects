# Learnova India — Next-Gen Learning Management System with Live Classes

Learnova India is a production-grade, full-stack Learning Management System (LMS) purpose-built for Indian learners, engineers, and educational institutions. It features Indian Rupee (₹ INR) pricing, Indian Standard Time (IST) class scheduling, vernacular & mobile-first course curricula, adaptive HLS video delivery, automated verifiable PDF certifications, and ultra-low latency WebRTC live classes.

---

## 🌟 Key Highlights & Indian Context Features

### 🎓 1. Student Experience
- **Interactive Course Discovery**: Curricula tailored for India-scale engineering (UPI transaction pipelines, Kubernetes flash-sale scaling, and Indian consumer design systems). Prices formatted in Indian Rupees (**₹ INR**).
- **Self-Paced Learning Interface**: Clean video player interface with module/lesson sidebar navigation and progress tracking.
- **Interactive Quizzes**: Multiple-choice assessments with immediate scoring, answer feedback, and explanations.
- **Verifiable PDF Certificates**: Automatically generated high-resolution PDF completion certificates with unique cryptographic certificate codes (`LRN-2026-XXXX`) recognizing skills under Indian national edtech standards.
- **Live Class Rooms**: Ultra-low latency video/audio conference rooms scheduled in Indian Standard Time (**IST**) with synchronized peer chat.
- **Student Dashboard**: Real-time progress bars, enrolled curriculum tracking, and upcoming live session reminders.

### 🧑‍🏫 2. Instructor Portal
- **Studio Dashboard**: Chart.js visualizations showing revenue performance in **₹ INR**, active students, and course counts.
- **Curriculum Authoring**: Full course creation workflow with metadata, pricing in Rupees, difficulty levels, and category assignment.
- **Live Class Scheduling**: Schedule cohort broadcast sessions with custom duration and room generation.
- **Stripe & UPI Test-Mode Integration**: Track gross earnings in INR, platform commission (15%), and net payouts with simulated test-mode transactions.

### 🛡️ 3. Platform Administration
- **Global Overview**: Platform metrics covering total users, instructors, active courses, and revenue in **₹ INR**.
- **User Directory**: Searchable, filterable directory with instant account approval/revocation.
- **Enterprise RBAC**: Strict role-based access control (`STUDENT`, `INSTRUCTOR`, `ADMIN`) enforced at backend route and service layers.

---

## 🏗️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Data Visualizations** | Chart.js & React-Chartjs-2 (INR ₹ Currency Formatting) |
| **Backend API** | Node.js, Express, TypeScript (Asia/Kolkata / IST Timezone) |
| **Database & ORM** | PostgreSQL 16+, Prisma ORM |
| **Video Transcoding** | FFmpeg processing pipeline with HLS playlist generator |
| **Video Delivery** | CloudFront-compatible CDN architecture with local storage fallback |
| **Live Classes** | LiveKit Server SDK with WebRTC conference rooms & demo simulation mode |
| **Document Engine** | PDFKit vector certificate generation (Learnova India branding) |
| **Payments** | Stripe Test-Mode Integration (INR ₹ currency support) |
| **Containerization** | Docker & Docker Compose |

---

## ⚡ Quick Start & Local Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running locally on port 5432 or via Docker)
- Redis (optional for BullMQ background workers)

### 1. Database Configuration
Ensure a PostgreSQL database named `learnova` is running:
```sql
CREATE DATABASE learnova;
```

### 2. Backend Setup
```bash
cd server
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run build
npm start
```
The backend API starts on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run build
npm run dev
```
The frontend application starts on `http://localhost:5173`.

---

## 🔑 Demo Credentials (Indian Personas)

The database is seeded with realistic Indian demonstration accounts across all three platform roles:

| Role | Name | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Student** | Priya Nair | `student@learnova.in` | `password123` | Enrolled courses, video player, quizzes, live classes, certificates |
| **Instructor** | Dr. Rajesh Kulkarni | `instructor@learnova.in` | `password123` | Instructor Studio, Chart.js ₹ revenue analytics, course authoring, live room host |
| **Admin** | Aarav Sharma | `admin@learnova.in` | `password123` | Platform analytics, user directory, instructor approval controls |

*Note: The login page at `http://localhost:5173/login` includes convenient 1-click demo buttons to automatically populate these credentials.*

---

## 🐳 Docker Deployment

To launch the complete multi-container stack (PostgreSQL, Redis, Express API, and Nginx-served React frontend):

```bash
docker compose up -d --build
```

Services will be mapped to:
- **Web Application**: `http://localhost:80`
- **Backend API**: `http://localhost:5000`
- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`

---

## 📺 Video Delivery & CloudFront Architecture

Learnova is designed with storage abstraction that seamlessly switches between local disk storage and cloud CDN delivery:

```
[ Instructor Upload ] 
         │
         ▼
[ Local/S3 Storage ] ──▶ [ Transcode Engine / FFmpeg ]
                                │
                                ▼
                   [ Multi-Bitrate HLS (.m3u8) ]
                                │
                                ▼
                   [ Amazon CloudFront CDN ]
                                │
                                ▼
                       [ Learnova Player ]
```

- When `ENABLE_CDN=false`, files are served directly from `/uploads` via Express static middleware.
- When `ENABLE_CDN=true`, URLs automatically route through the configured `CLOUDFRONT_DOMAIN` (e.g. `https://d111111abcdef8.cloudfront.net/hls/...`).

---

## 📡 LiveKit WebRTC Live Classes

Learnova integrates the official `livekit-server-sdk`.
- Room tokens are cryptographically generated on the backend with publisher/subscriber grants based on role.
- If live credentials are not set, Learnova activates a transparent **Simulation Mode** that preserves the exact WebRTC tokens and conference room interface with audio/video toggles, active participant tiles, and synchronized live chat.

---

## 💳 Stripe Test-Mode Integration

- Supports test payment intents and webhook events.
- Automatically calculates a 15% platform commission on every course purchase.
- Instructor net earnings and transaction histories are tracked in the database and visualized in Chart.js.

---

## 📖 Further Documentation

- [System Architecture](ARCHITECTURE.md)
- [REST API Documentation](API_DOCUMENTATION.md)
- [Testing Verification Report](TESTING.md)
- [14-Day Development Roadmap](DEVELOPMENT_ROADMAP.md)
