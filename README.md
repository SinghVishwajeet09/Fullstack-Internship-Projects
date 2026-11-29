# Full-Stack Engineering Internship — Final Project Submission

**Student / Intern:** Vishwajeet Singh  
**GitHub Profile:** [SinghVishwajeet09](https://github.com/SinghVishwajeet09)  
**Submission Repository:** [Fullstack-Internship-Projects](https://github.com/SinghVishwajeet09/Fullstack-Internship-Projects)  
**Internship Term:** 1 Month (Two 14-Day Intensive Development Sprints)  

---

## 📌 Allotted Projects & Track Breakdown

In accordance with the mandatory submission instructions, projects are organized into subfolders matching the allotted track codes:

- **Project #1 of 2 (Track FS-04):** `FS-04-TaskFlow/` — Multi-Tenant Project Management SaaS
  - Original source repo & commit history: [SinghVishwajeet09/TaskFlow](https://github.com/SinghVishwajeet09/TaskFlow)
- **Project #2 of 2 (Track FS-03):** `FS-03-Learnova/` — Next-Gen LMS with LiveKit Classes & HLS Video

---

## 📁 Repository Structure Overview

```
Fullstack-Internship-Projects/
├── README.md                      # Master repository overview & evaluation guide
│
├── FS-04-TaskFlow/                # [Track FS-04]: Project #1 of 2 - TaskFlow
│   ├── client/                    # React 18, TypeScript, Vite, Tailwind CSS, @dnd-kit
│   ├── server/                    # Node.js, Express, TypeScript, Prisma ORM, PostgreSQL
│   ├── screenshots/                   # Complete UI screenshots (Kanban, Sprints, Billing)
│   ├── docker-compose.yml         # Container configuration
│   ├── README.md                  # TaskFlow Setup & Architecture Docs
│   ├── TaskFlow_Presentation.pptx # Final presentation slide deck
│   └── REFLECTION.md              # Intern ownership & technical reflections
│
└── FS-03-Learnova/                # [Track FS-03]: Project #2 of 2 - Learnova
    ├── client/                    # React 18, TypeScript, Vite, Tailwind CSS, WebRTC
    ├── server/                    # Express, TypeScript, Prisma ORM, PostgreSQL
    ├── screenshots/               # Full-resolution UI screenshots:
    │   ├── 01_landing_page.png    # Landing page with hero & India pricing
    │   ├── 02_course_catalog.png  # 15 technical courses with search & filters
    │   ├── 03_login_page.png      # 1-Click demo authentication
    │   └── 04_live_classes.png    # Real-time WebRTC live classroom schedule
    ├── docker-compose.yml         # Container configuration
    ├── README.md                  # Complete Learnova Docs & Demo Credentials
    ├── ARCHITECTURE.md            # Mermaid Architecture Diagrams
    ├── API_DOCUMENTATION.md       # Comprehensive REST API Reference
    ├── BENCHMARKS.md              # Empirical Latency & 100% Quiz Accuracy
    ├── Learnova_Presentation.pptx # Final presentation slide deck
    ├── REFLECTIONS.md             # Direct Project Ownership Breakdown
    └── DEVELOPMENT_ROADMAP.md     # 14-Day Sprint Breakdown & Milestones
```

---

## 🚀 Projects Summary

### 1. Project #1 of 2 (Track FS-04): TaskFlow (Multi-Tenant SaaS Project Management Platform)
- **Directory:** [FS-04-TaskFlow/](FS-04-TaskFlow/)
- **Core Stack:** React, TypeScript, Vite, Node.js, Express, PostgreSQL, Prisma, Stripe Billing, dnd-kit.
- **Key Capabilities:** Multi-tenant workspace isolation, dynamic Kanban drag-and-drop boards, sprint planning, RBAC permission tiers, Stripe subscription billing, and activity audit logging.
- **Screenshots Included:** `FS-04-TaskFlow/screenshots/`

### 2. Project #2 of 2 (Track FS-03): Learnova India (LMS with Live Classes & Video Delivery)
- **Directory:** [FS-03-Learnova/](FS-03-Learnova/)
- **Core Stack:** React 18, TypeScript, Tailwind CSS, Node.js, Express, PostgreSQL, Prisma, LiveKit WebRTC, PDFKit.
- **Key Capabilities:** 
  - 15 comprehensive technical courses priced in Indian Rupees (**₹ INR**).
  - Adaptive in-app video player with verified **YouTube masterclass streaming**.
  - **LiveKit WebRTC Live Classes** with real in-browser user webcam & microphone broadcasting.
  - Automated multiple-choice quiz evaluation with immediate score calculation and answer explanations.
  - Downloadable tamper-evident high-res vector **PDF completion certificates** (`LRN-2026-XXXX`).
  - Instructor revenue analytics dashboard with **Chart.js** monthly trend curves and platform admin controls.
- **Screenshots Included:** `FS-03-Learnova/screenshots/`

---

## ⚡ Quick Start for Evaluators

Each project is fully containerized and can be launched independently:

### Running FS-03-Learnova:
```bash
cd FS-03-Learnova/server
npm install && npx prisma db push && npx tsx prisma/seed.ts
npm run build && npm start
# In a new terminal:
cd FS-03-Learnova/client
npm install && npm run dev
```
- Web Application: `http://localhost:5173` (1-click demo logins available for Student, Instructor, and Admin).
- API Health Check: `http://localhost:5000/api/health`

### Running FS-04-TaskFlow:
```bash
cd FS-04-TaskFlow/server
npm install && npx prisma db push && npx tsx prisma/seed.ts
npm run dev
# In a new terminal:
cd FS-04-TaskFlow/client
npm install && npm run dev
```

---

## 🏆 Evaluation Links

- **Final Presentation Slides:** [FS-03-Learnova/Learnova_Presentation.pptx](FS-03-Learnova/Learnova_Presentation.pptx)
- **Empirical Benchmarks & Test Report:** [FS-03-Learnova/BENCHMARKS.md](FS-03-Learnova/BENCHMARKS.md)
- **Individual Reflection & Ownership:** [FS-03-Learnova/REFLECTIONS.md](FS-03-Learnova/REFLECTIONS.md)
- **14-Day Sprint Roadmap:** [FS-03-Learnova/DEVELOPMENT_ROADMAP.md](FS-03-Learnova/DEVELOPMENT_ROADMAP.md)
- **System Architecture & Mermaid Diagrams:** [FS-03-Learnova/ARCHITECTURE.md](FS-03-Learnova/ARCHITECTURE.md)
