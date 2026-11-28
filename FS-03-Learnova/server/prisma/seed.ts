import { PrismaClient, Role, DifficultyLevel, CourseStatus, LiveClassStatus, TransactionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Learnova 15+ comprehensive courses database seeding with verified YouTube videos...');

  // Clean existing data in reverse relational order
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.liveClass.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();
  await prisma.category.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Seed Categories
  const catCloud = await prisma.category.create({
    data: {
      id: 'cat-tech',
      name: 'Cloud & DevOps Engineering',
      slug: 'technology',
      description: 'Distributed architectures, Kubernetes, microservices, and India-scale infrastructure.',
      icon: 'Server',
    },
  });

  const catDesign = await prisma.category.create({
    data: {
      id: 'cat-design',
      name: 'UI/UX & Product Design',
      slug: 'design',
      description: 'Design systems, mobile-first UX, vernacular localization, and product prototyping.',
      icon: 'Palette',
    },
  });

  const catData = await prisma.category.create({
    data: {
      id: 'cat-data',
      name: 'AI & Data Science',
      slug: 'ai-data',
      description: 'Generative AI, Large Language Models, PyTorch, RAG pipelines, and vector databases.',
      icon: 'Cpu',
    },
  });

  const catWeb = await prisma.category.create({
    data: {
      id: 'cat-web',
      name: 'Full-Stack Web Development',
      slug: 'web-dev',
      description: 'Modern full-stack web engineering with React, Next.js, Node.js, and PostgreSQL.',
      icon: 'Code',
    },
  });

  const catMobile = await prisma.category.create({
    data: {
      id: 'cat-mobile',
      name: 'Mobile App Engineering',
      slug: 'mobile-dev',
      description: 'Cross-platform mobile apps with Flutter, React Native, and native Android performance.',
      icon: 'Smartphone',
    },
  });

  const catCyber = await prisma.category.create({
    data: {
      id: 'cat-cyber',
      name: 'Cybersecurity & Ethical Hacking',
      slug: 'cybersecurity',
      description: 'AppSec, penetration testing, network defense, and DevSecOps security auditing.',
      icon: 'Shield',
    },
  });

  // 2. Seed Users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@learnova.in',
      passwordHash,
      firstName: 'Aarav',
      lastName: 'Sharma',
      role: Role.ADMIN,
      headline: 'Platform Operations Lead & System Administrator · Bengaluru, Karnataka',
      isApproved: true,
      profile: {
        create: {
          website: 'https://learnova.in',
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 98765 43210',
        },
      },
    },
  });

  const instructor1 = await prisma.user.create({
    data: {
      email: 'instructor@learnova.in',
      passwordHash,
      firstName: 'Dr. Rajesh',
      lastName: 'Kulkarni',
      role: Role.INSTRUCTOR,
      headline: 'Principal Cloud Architect & IIT Bombay Alum · Pune, Maharashtra',
      bio: 'Author of enterprise cloud architectural blueprints. Mentored 30,000+ engineers across distributed systems and cloud native architectures.',
      isApproved: true,
      profile: {
        create: {
          website: 'https://rajeshkulkarni.dev',
          github: 'rajeshkulkarni',
          skills: ['Kubernetes', 'Go', 'Distributed Systems', 'UPI Architecture', 'PostgreSQL'],
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 91234 56789',
        },
      },
    },
  });

  const instructor2 = await prisma.user.create({
    data: {
      email: 'ananya.iyer@learnova.in',
      passwordHash,
      firstName: 'Ananya',
      lastName: 'Iyer',
      role: Role.INSTRUCTOR,
      headline: 'Senior Full-Stack Staff Engineer · Bengaluru',
      bio: 'Ex-Flipkart & Razorpay architect specializing in ultra-fast React, TypeScript, and modern GraphQL/REST platforms.',
      isApproved: true,
      profile: {
        create: {
          website: 'https://ananyaiyer.tech',
          github: 'ananyaiyer',
          skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'System Design'],
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 98450 11223',
        },
      },
    },
  });

  const instructor3 = await prisma.user.create({
    data: {
      email: 'vikram.sen@learnova.in',
      passwordHash,
      firstName: 'Vikram',
      lastName: 'Sen',
      role: Role.INSTRUCTOR,
      headline: 'Lead AI & Machine Learning Scientist · Hyderabad, Telangana',
      bio: 'IIT Kharagpur alumnus. Specializes in building and deploying multi-lingual LLM applications and agentic workflows for Indian enterprises.',
      isApproved: true,
      profile: {
        create: {
          website: 'https://vikramsen.ai',
          github: 'vikramsen',
          skills: ['Python', 'PyTorch', 'LangChain', 'Llama 3', 'Transformers'],
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 97110 33445',
        },
      },
    },
  });

  const instructor4 = await prisma.user.create({
    data: {
      email: 'rohit.verma@learnova.in',
      passwordHash,
      firstName: 'Rohit',
      lastName: 'Verma',
      role: Role.INSTRUCTOR,
      headline: 'Senior Mobile & Flutter Architect · Gurugram, NCR',
      bio: 'Built cross-platform apps with 10M+ downloads. Expert in high-framerate mobile rendering and offline-first state synchronization.',
      isApproved: true,
      profile: {
        create: {
          website: 'https://rohitverma.dev',
          github: 'rohitverma',
          skills: ['Flutter', 'Dart', 'React Native', 'Kotlin', 'Firebase'],
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 99100 22334',
        },
      },
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      email: 'student@learnova.in',
      passwordHash,
      firstName: 'Priya',
      lastName: 'Nair',
      role: Role.STUDENT,
      headline: 'Software Engineer @ Tech Hub · Kochi / Bengaluru',
      isApproved: true,
      profile: {
        create: {
          skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
          timezone: 'Asia/Kolkata',
          phoneNumber: '+91 99887 76655',
        },
      },
    },
  });

  // Course Definitions List
  const coursesData = [
    {
      title: 'Architecting Enterprise Microservices & UPI Payment Scale on Cloud',
      slug: 'architecting-enterprise-microservices-upi-cloud',
      subtitle: 'Build production-ready distributed systems handling billions of UPI transactions on Kubernetes.',
      description: 'Master high-concurrency payment gateway engineering, circuit breaking, and zero-downtime Kubernetes deployments.',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800',
      price: 2499.0,
      level: DifficultyLevel.ADVANCED,
      instructorId: instructor1.id,
      categoryId: catCloud.id,
      tags: ['Kubernetes', 'Microservices', 'FinTech', 'UPI'],
      lessons: [
        {
          title: 'Decomposing Legacy Banking Systems: Strangler Fig Pattern',
          description: 'Safe incremental migration from legacy monoliths to microservices.',
          videoUrl: 'https://www.youtube.com/watch?v=1xo-0gCVhTU',
          durationMinutes: 28,
        },
        {
          title: 'Kubernetes Pod Topology and Graceful Termination during Traffic Peaks',
          description: 'Managing pre-stop hooks and pod disruption budgets for high availability.',
          videoUrl: 'https://www.youtube.com/watch?v=X48VuDVv0do',
          durationMinutes: 34,
        },
        {
          title: 'Distributed Retries, Exponential Backoff & Jitter for Payment APIs',
          description: 'Prevent cascading timeouts when upstream bank endpoints experience latency.',
          videoUrl: 'https://www.youtube.com/watch?v=y8OnoxKotPQ',
          durationMinutes: 22,
        },
      ],
    },
    {
      title: 'Building Scalable Design Systems for Indian Consumer Apps in React & Tailwind',
      slug: 'scalable-design-systems-indian-consumer-apps',
      subtitle: 'Master accessible tokenized components, multi-lingual vernacular support, and responsive mobile-first UX.',
      description: 'Learn how top Indian consumer product teams design interfaces that delight millions across 4G/5G mobile networks.',
      thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800',
      price: 1499.0,
      level: DifficultyLevel.INTERMEDIATE,
      instructorId: instructor1.id,
      categoryId: catDesign.id,
      tags: ['React', 'Tailwind', 'Design Systems', 'Mobile First'],
      lessons: [
        {
          title: 'Token Systems: Typography, Elevation, and Compact Spacing Grids',
          description: 'Structuring design tokens for responsive cross-platform layout fidelity.',
          videoUrl: 'https://www.youtube.com/watch?v=l-s9MGoBiVU',
          durationMinutes: 26,
        },
        {
          title: 'Building High-Performance Reusable Card & Modal Components',
          description: 'Writing reusable accessible atomic components in Tailwind CSS.',
          videoUrl: 'https://www.youtube.com/watch?v=mJ3bGvy056Q',
          durationMinutes: 30,
        },
      ],
    },
    {
      title: 'Complete Next.js, React & Node Full-Stack Masterclass (Hindi / English)',
      slug: 'complete-nextjs-react-fullstack-masterclass',
      subtitle: 'Build production-ready Indian SaaS and e-commerce platforms with App Router, Server Actions, and PostgreSQL.',
      description: 'Master full-stack web engineering from frontend components to server actions, relational schema design, and production deployments.',
      thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800',
      price: 1999.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor2.id,
      categoryId: catWeb.id,
      tags: ['Next.js', 'React', 'FullStack', 'PostgreSQL', 'TypeScript'],
      lessons: [
        {
          title: 'Next.js 14 App Router & Server Components Crash Course',
          description: 'Understanding Server Components, Client Components, and streaming SSR.',
          videoUrl: 'https://www.youtube.com/watch?v=843nec-IvW0',
          durationMinutes: 45,
        },
        {
          title: 'React TypeScript Essentials: Generics, Props & State Types',
          description: 'Writing bulletproof typed components with zero runtime errors.',
          videoUrl: 'https://www.youtube.com/watch?v=TiSGujM22OI',
          durationMinutes: 38,
        },
      ],
    },
    {
      title: 'Applied Generative AI, RAG & LLM Agents for Indian Enterprises',
      slug: 'applied-generative-ai-rag-llm-agents',
      subtitle: 'Build production-ready RAG architectures, local Indic LLM models, and autonomous tool-using AI agents.',
      description: 'Move beyond prompt engineering to building robust AI systems with LangChain, LangGraph, and vector databases.',
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=800',
      price: 2999.0,
      level: DifficultyLevel.ADVANCED,
      instructorId: instructor3.id,
      categoryId: catData.id,
      tags: ['AI', 'LLM', 'RAG', 'LangChain', 'Python'],
      lessons: [
        {
          title: 'RAG Architecture from Scratch: Embeddings, Vector Stores & Chunking',
          description: 'Prevent hallucinations in enterprise documents using dense semantic embeddings.',
          videoUrl: 'https://www.youtube.com/watch?v=tcqEUSNCn8I',
          durationMinutes: 40,
        },
        {
          title: 'Building Autonomous AI Agents with LangChain & Tool Calling',
          description: 'Build agents that plan, reason, and query external APIs autonomously.',
          videoUrl: 'https://www.youtube.com/watch?v=aywZrzNaKjs',
          durationMinutes: 52,
        },
      ],
    },
    {
      title: 'Production Docker, CI/CD & DevOps Engineering Bootcamp',
      slug: 'production-docker-cicd-devops-bootcamp',
      subtitle: 'From zero to deploying automated GitHub Actions pipelines, multi-stage containers, and cloud monitoring.',
      description: 'A hands-on, zero-fluff DevOps roadmap containerizing applications, setting up automated testing gates, and publishing to registries.',
      thumbnail: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?q=80&w=800',
      price: 1299.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor1.id,
      categoryId: catCloud.id,
      tags: ['DevOps', 'Docker', 'CI/CD', 'GitHub Actions', 'Linux'],
      lessons: [
        {
          title: 'Docker Complete Hands-on Guide for Developers',
          description: 'Understanding containers, volumes, networking, and Docker Compose.',
          videoUrl: 'https://www.youtube.com/watch?v=fqMOX6JJhGo',
          durationMinutes: 48,
        },
        {
          title: 'Automated CI/CD Pipelines with GitHub Actions',
          description: 'Write test automation, linting gates, and automated deployment pipelines.',
          videoUrl: 'https://www.youtube.com/watch?v=R8_veQiYBjI',
          durationMinutes: 35,
        },
      ],
    },
    // NEW COURSE 6: Python for Data Science & Machine Learning
    {
      title: 'Python for Data Science, Pandas & Machine Learning Masterclass',
      slug: 'python-data-science-machine-learning-masterclass',
      subtitle: 'Analyze large Indian market datasets, build predictive models, and master NumPy, Pandas & Scikit-Learn.',
      description: 'Comprehensive data analysis course from basic data wrangling to regression, classification, clustering, and model evaluation.',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800',
      price: 1799.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor3.id,
      categoryId: catData.id,
      tags: ['Python', 'Pandas', 'Data Science', 'Machine Learning'],
      lessons: [
        {
          title: 'Python for Beginners: Complete Hands-On Crash Course',
          description: 'Master variables, loops, data structures, and functions.',
          videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
          durationMinutes: 60,
        },
        {
          title: 'Pandas & NumPy for High-Speed Data Analysis',
          description: 'Clean, reshape, aggregate, and visualize real-world tabular datasets.',
          videoUrl: 'https://www.youtube.com/watch?v=vmEHCJofslg',
          durationMinutes: 55,
        },
      ],
    },
    // NEW COURSE 7: Flutter & Dart Mobile App Development
    {
      title: 'Flutter & Dart: Build Production iOS & Android Apps (Hindi / English)',
      slug: 'flutter-dart-build-production-mobile-apps',
      subtitle: 'Ship 60FPS native mobile apps for Indian consumers with Bloc state management, Firebase, and offline cache.',
      description: 'Learn modern Flutter architecture, custom widget animations, REST/GraphQL integration, push notifications, and Play Store releases.',
      thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=800',
      price: 1899.0,
      level: DifficultyLevel.INTERMEDIATE,
      instructorId: instructor4.id,
      categoryId: catMobile.id,
      tags: ['Flutter', 'Dart', 'Mobile', 'Android', 'iOS'],
      lessons: [
        {
          title: 'Flutter Complete Course for Beginners: Build Your First App',
          description: 'Widget trees, layout primitives, Scaffold, and responsive rendering.',
          videoUrl: 'https://www.youtube.com/watch?v=VPvVD8t02E8',
          durationMinutes: 50,
        },
        {
          title: 'State Management with Bloc & Clean Mobile Architecture',
          description: 'Separating business logic from UI widgets with testable Bloc patterns.',
          videoUrl: 'https://www.youtube.com/watch?v=oxeYeMH6-48',
          durationMinutes: 42,
        },
      ],
    },
    // NEW COURSE 8: React Native with Expo
    {
      title: 'React Native & Expo: Build High-Performance Indian Consumer Apps',
      slug: 'react-native-expo-production-mobile-apps',
      subtitle: 'Use your React skills to build native iOS and Android apps with Expo Router and NativeWind.',
      description: 'Build native mobile interfaces with React Native, universal navigation, camera and location permissions, and device storage.',
      thumbnail: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?q=80&w=800',
      price: 1699.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor4.id,
      categoryId: catMobile.id,
      tags: ['React Native', 'Expo', 'Mobile', 'JavaScript', 'TypeScript'],
      lessons: [
        {
          title: 'React Native Crash Course: Build Real Native Mobile Apps',
          description: 'Native components, Flexbox layouts, Touchables, and navigation.',
          videoUrl: 'https://www.youtube.com/watch?v=0-S5a0eXPoc',
          durationMinutes: 52,
        },
        {
          title: 'Expo Router & Offline Storage with AsyncStorage',
          description: 'File-based native routing and persisting user settings locally.',
          videoUrl: 'https://www.youtube.com/watch?v=9oHY5369Y8I',
          durationMinutes: 40,
        },
      ],
    },
    // NEW COURSE 9: PostgreSQL & Database Performance Tuning
    {
      title: 'PostgreSQL Deep Dive: Query Optimization, Indexing & Database Internals',
      slug: 'postgresql-deep-dive-query-optimization-indexing',
      subtitle: 'Master EXPLAIN ANALYZE, B-Tree and GIN indexes, partitioning, and connection pooling under heavy load.',
      description: 'Stop guessing why your SQL queries are slow! Master PostgreSQL query execution plans, vacuuming, MVCC internals, and pgBouncer.',
      thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=800',
      price: 2199.0,
      level: DifficultyLevel.ADVANCED,
      instructorId: instructor1.id,
      categoryId: catCloud.id,
      tags: ['PostgreSQL', 'SQL', 'Database', 'Performance', 'Indexing'],
      lessons: [
        {
          title: 'PostgreSQL Complete Tutorial: From SQL Basics to Advanced Queries',
          description: 'Relational data modeling, foreign keys, window functions, and CTEs.',
          videoUrl: 'https://www.youtube.com/watch?v=qw--VYLpxG4',
          durationMinutes: 65,
        },
        {
          title: 'Database Indexing & Query Optimization with EXPLAIN ANALYZE',
          description: 'How PostgreSQL executes queries and when to use B-Trees, Hash, and GIN indexes.',
          videoUrl: 'https://www.youtube.com/watch?v=clqv_v06q_E',
          durationMinutes: 45,
        },
      ],
    },
    // NEW COURSE 10: Ethical Hacking & Cybersecurity
    {
      title: 'Practical Ethical Hacking, Network Defense & Web Application Security',
      slug: 'practical-ethical-hacking-web-application-security',
      subtitle: 'Learn vulnerability assessment, OWASP Top 10 exploits, network packet analysis, and defensive patching.',
      description: 'Hands-on offensive and defensive cybersecurity fundamentals. Learn SQL Injection, XSS, CSRF, Wireshark packet capture, and security hardening.',
      thumbnail: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800',
      price: 2299.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor1.id,
      categoryId: catCyber.id,
      tags: ['Cybersecurity', 'Ethical Hacking', 'OWASP', 'Linux', 'Security'],
      lessons: [
        {
          title: 'Ethical Hacking Full Course: Learn Penetration Testing from Scratch',
          description: 'Reconnaissance, port scanning with Nmap, and network vulnerabilities.',
          videoUrl: 'https://www.youtube.com/watch?v=3Kq1MIfTWCE',
          durationMinutes: 70,
        },
        {
          title: 'OWASP Top 10 Web Vulnerabilities & Prevention Guide',
          description: 'Hands-on analysis of Injection, Broken Access Control, and SSRF attacks.',
          videoUrl: 'https://www.youtube.com/watch?v=Xh0E_103-9Q',
          durationMinutes: 48,
        },
      ],
    },
    // NEW COURSE 11: Go (Golang) Microservices Engineering
    {
      title: 'Golang for Backend Engineers: Build High-Performance Microservices',
      slug: 'golang-backend-engineers-high-performance-microservices',
      subtitle: 'Master Goroutines, channels, interfaces, gRPC, and building blazing-fast HTTP services in Go.',
      description: 'Why top fintechs and cloud providers use Go for concurrency. Learn memory allocation, pointers, gRPC contracts, and streaming APIs.',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800',
      price: 2199.0,
      level: DifficultyLevel.INTERMEDIATE,
      instructorId: instructor1.id,
      categoryId: catCloud.id,
      tags: ['Go', 'Golang', 'Microservices', 'gRPC', 'Backend'],
      lessons: [
        {
          title: 'Go Programming Language: Complete Hands-On Crash Course',
          description: 'Types, structs, slices, error handling patterns, and interfaces in Go.',
          videoUrl: 'https://www.youtube.com/watch?v=un6ZyFkqFKo',
          durationMinutes: 58,
        },
        {
          title: 'Concurrency in Go: Goroutines, Channels & Worker Pools',
          description: 'Writing race-condition-free concurrent code with sync primitives and channels.',
          videoUrl: 'https://www.youtube.com/watch?v=qyM8Pi1KiiM',
          durationMinutes: 44,
        },
      ],
    },
    // NEW COURSE 12: System Design for SDE-2 & SDE-3 Indian Tech Interviews
    {
      title: 'System Design Interview Masterclass: High-Scale Distributed Systems',
      slug: 'system-design-interview-masterclass-high-scale',
      subtitle: 'Prepare for Top Indian Tech Unicorn & MNC interviews: Rate limiters, WhatsApp architecture, and Sharding.',
      description: 'Ace your low-level and high-level system design rounds! Learn caching tiers, consistent hashing, message brokers, and database partitioning.',
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800',
      price: 2799.0,
      level: DifficultyLevel.ADVANCED,
      instructorId: instructor2.id,
      categoryId: catWeb.id,
      tags: ['System Design', 'Interviews', 'Distributed Systems', 'Architecture'],
      lessons: [
        {
          title: 'System Design for Beginners: Fundamental Concepts & Architecture Tradeoffs',
          description: 'Horizontal vs Vertical scaling, Load balancers, and CAP Theorem.',
          videoUrl: 'https://www.youtube.com/watch?v=m8Icp_Cid5o',
          durationMinutes: 45,
        },
        {
          title: 'Designing a Scalable Chat Application like WhatsApp',
          description: 'WebSockets, message queues, presence servers, and end-to-end encryption delivery.',
          videoUrl: 'https://www.youtube.com/watch?v=vvhC64hQZMk',
          durationMinutes: 50,
        },
      ],
    },
    // NEW COURSE 13: Figma UI/UX Design & Prototyping
    {
      title: 'Figma UI/UX Design Masterclass: From Wireframes to High-Fidelity Prototypes',
      slug: 'figma-ui-ux-design-wireframes-prototypes',
      subtitle: 'Master Auto Layout 5.0, component variants, smart animations, and client presentation decks.',
      description: 'Learn modern digital product design used by leading tech startups. From user research to design tokens and handoffs.',
      thumbnail: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=800',
      price: 1399.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor1.id,
      categoryId: catDesign.id,
      tags: ['Figma', 'UI/UX', 'Design', 'Prototyping', 'Product Design'],
      lessons: [
        {
          title: 'Figma UI Design Full Course: Master Auto Layout & Components',
          description: 'Frames, responsive constraints, typography scales, and color systems.',
          videoUrl: 'https://www.youtube.com/watch?v=FTFaQWZBqQ8',
          durationMinutes: 55,
        },
        {
          title: 'Interactive Prototyping & Micro-Interactions in Figma',
          description: 'Creating realistic clickable prototypes with smart animates and transitions.',
          videoUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
          durationMinutes: 38,
        },
      ],
    },
    // NEW COURSE 14: Data Structures & Algorithms in Java / C++
    {
      title: 'Data Structures & Algorithms (DSA) Bootcamp for Indian Tech Placements',
      slug: 'data-structures-algorithms-dsa-bootcamp-placements',
      subtitle: 'Crack campus placements and product company coding rounds: Trees, Dynamic Programming & Graphs.',
      description: 'The definitive DSA preparation course covering Big-O analysis, Recursion, Binary Search, Sliding Window, Trees, and Dynamic Programming.',
      thumbnail: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=800',
      price: 1599.0,
      level: DifficultyLevel.BEGINNER,
      instructorId: instructor2.id,
      categoryId: catWeb.id,
      tags: ['DSA', 'Algorithms', 'Placements', 'Java', 'Coding'],
      lessons: [
        {
          title: 'Data Structures and Algorithms for Beginners: Complete Roadmap',
          description: 'Big-O notation, arrays, strings, and asymptotic complexity analysis.',
          videoUrl: 'https://www.youtube.com/watch?v=8hly31xKli0',
          durationMinutes: 62,
        },
        {
          title: 'Dynamic Programming: Tabulation vs Memoization Masterclass',
          description: 'Recognizing optimal substructure and overlapping subproblems in coding rounds.',
          videoUrl: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
          durationMinutes: 50,
        },
      ],
    },
    // NEW COURSE 15: Deep Learning & Computer Vision with PyTorch
    {
      title: 'Deep Learning & Computer Vision with PyTorch: Object Detection & CNNs',
      slug: 'deep-learning-computer-vision-pytorch-cnns',
      subtitle: 'Train Convolutional Neural Networks, fine-tune YOLO models, and build real-time visual inspection apps.',
      description: 'Step-by-step deep learning from tensor operations to backpropagation, custom image datasets, transfer learning, and model exports.',
      thumbnail: 'https://images.unsplash.com/photo-1527430253228-e93688616381?q=80&w=800',
      price: 2699.0,
      level: DifficultyLevel.ADVANCED,
      instructorId: instructor3.id,
      categoryId: catData.id,
      tags: ['Deep Learning', 'PyTorch', 'Computer Vision', 'CNN', 'AI'],
      lessons: [
        {
          title: 'PyTorch for Deep Learning: Complete Hands-On Bootcamp',
          description: 'Tensors, autograd, forward passes, loss functions, and optimizers.',
          videoUrl: 'https://www.youtube.com/watch?v=V_xro1bcAuA',
          durationMinutes: 65,
        },
        {
          title: 'Convolutional Neural Networks (CNNs) & Image Classification',
          description: 'Building custom convolutional networks for image feature extraction.',
          videoUrl: 'https://www.youtube.com/watch?v=HGwBXDKFk9I',
          durationMinutes: 48,
        },
      ],
    },
  ];

  // Insert all courses, modules, lessons, and quizzes
  for (const c of coursesData) {
    const createdCourse = await prisma.course.create({
      data: {
        title: c.title,
        slug: c.slug,
        subtitle: c.subtitle,
        description: c.description,
        thumbnail: c.thumbnail,
        price: c.price,
        isFree: false,
        level: c.level,
        status: CourseStatus.PUBLISHED,
        instructorId: c.instructorId,
        categoryId: c.categoryId,
        tags: c.tags,
        requirements: ['Laptop with Internet connection', 'Enthusiasm to learn and build real-world software'],
        learningOutcomes: [
          'Gain practical industry-ready engineering skills',
          'Build and deploy production-grade portfolio projects',
          'Earn verifiable certificate of completion upon graduation',
        ],
      },
    });

    const mod = await prisma.module.create({
      data: {
        title: 'Core Curriculum & Hands-on Projects',
        courseId: createdCourse.id,
        orderIndex: 1,
      },
    });

    for (let i = 0; i < c.lessons.length; i++) {
      const les = c.lessons[i];
      const createdLesson = await prisma.lesson.create({
        data: {
          title: les.title,
          description: les.description,
          durationMinutes: les.durationMinutes,
          orderIndex: i + 1,
          isFreePreview: i === 0,
          moduleId: mod.id,
          videoUrl: les.videoUrl,
          videoProcessing: 'COMPLETED',
        },
      });

      // Add a quiz for the first lesson of each course
      if (i === 0) {
        const quiz = await prisma.quiz.create({
          data: {
            title: `${c.title.split(':')[0]} Knowledge Check`,
            passingScore: 70,
            lessonId: createdLesson.id,
          },
        });

        const q = await prisma.question.create({
          data: {
            quizId: quiz.id,
            questionText: `What is the primary practical objective covered in "${les.title}"?`,
            explanation: 'The course curriculum is designed to teach real-world production engineering patterns through hands-on implementation.',
            orderIndex: 1,
          },
        });

        await prisma.option.createMany({
          data: [
            { questionId: q.id, optionText: 'Only memorizing theoretical definitions for exams', isCorrect: false },
            { questionId: q.id, optionText: 'Mastering hands-on production engineering best practices and architectural tradeoffs', isCorrect: true },
            { questionId: q.id, optionText: 'Relying exclusively on legacy manual workflows', isCorrect: false },
          ],
        });
      }
    }
  }

  // 3. Seed Scheduled Live Classes (in IST)
  const allCourses = await prisma.course.findMany();
  await prisma.liveClass.create({
    data: {
      title: 'Live Workshop: Debugging High-Throughput Kubernetes Incidents in Production',
      description: 'Live interactive triage covering real-world OOMKills, thread starvation, and connection pool exhaustion.',
      courseId: allCourses[0].id,
      instructorId: instructor1.id,
      roomName: 'in-k8s-live-triage-room',
      startTime: new Date(Date.now() + 3600 * 1000 * 2), // 2 hours from now
      durationMinutes: 90,
      status: LiveClassStatus.SCHEDULED,
      chatMessages: {
        create: [
          {
            userId: instructor1.id,
            message: 'Namaste everyone! Have your laptops ready with kubectl and terminal configured for today’s live lab.',
          },
          {
            userId: studentUser.id,
            message: 'Namaste Sir! Excited for the live Kubernetes cluster debugging session.',
          },
        ],
      },
    },
  });

  await prisma.liveClass.create({
    data: {
      title: 'Live Masterclass: Next.js 14 App Router Optimization & Q&A',
      description: 'Live architectural review of high-performance Server Actions and database connection pooling.',
      courseId: allCourses[2].id,
      instructorId: instructor2.id,
      roomName: 'in-nextjs-live-masterclass',
      startTime: new Date(Date.now() + 3600 * 1000 * 24), // tomorrow
      durationMinutes: 60,
      status: LiveClassStatus.SCHEDULED,
    },
  });

  await prisma.liveClass.create({
    data: {
      title: 'Live AMA: Building & Deploying Custom Enterprise LLM Agents',
      description: 'Live coding session demonstrating how to build an autonomous customer support agent for Indian e-commerce.',
      courseId: allCourses[3].id,
      instructorId: instructor3.id,
      roomName: 'in-ai-agents-live-room',
      startTime: new Date(Date.now() + 3600 * 1000 * 48), // in 2 days
      durationMinutes: 75,
      status: LiveClassStatus.SCHEDULED,
    },
  });

  // 4. Seed Student Enrollments
  const enrolledCourses = allCourses.slice(0, 3);
  for (const c of enrolledCourses) {
    await prisma.enrollment.create({
      data: {
        userId: studentUser.id,
        courseId: c.id,
        progressPercent: 50.0,
        isCompleted: false,
      },
    });

    const firstLesson = await prisma.lesson.findFirst({
      where: { module: { courseId: c.id } },
    });

    if (firstLesson) {
      await prisma.lessonProgress.create({
        data: {
          userId: studentUser.id,
          lessonId: firstLesson.id,
          isCompleted: true,
          completedAt: new Date(),
        },
      });
    }

    await prisma.transaction.create({
      data: {
        stripePaymentId: `pi_in_test_${Math.random().toString(36).substring(2, 9)}`,
        userId: studentUser.id,
        instructorId: c.instructorId,
        courseId: c.id,
        amount: c.price,
        platformFee: Number(c.price) * 0.15,
        netAmount: Number(c.price) * 0.85,
        status: TransactionStatus.COMPLETED,
        currency: 'inr',
        isSimulated: true,
      },
    });
  }

  // 5. Seed Reviews
  await prisma.review.create({
    data: {
      userId: studentUser.id,
      courseId: allCourses[0].id,
      rating: 5,
      comment: 'Superb course! Dr. Rajesh explains real-world high-concurrency payment architectures with unmatched depth. The YouTube lessons and live classes are top quality.',
    },
  });

  console.log(`✅ Learnova 15 comprehensive Indian courses database seeded successfully!`);
  console.log('   Admin:      admin@learnova.in      / password123 (Aarav Sharma)');
  console.log('   Instructor: instructor@learnova.in / password123 (Dr. Rajesh Kulkarni)');
  console.log('   Student:    student@learnova.in    / password123 (Priya Nair)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
