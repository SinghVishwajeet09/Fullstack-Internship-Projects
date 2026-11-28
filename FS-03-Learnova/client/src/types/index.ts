export type Role = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatar?: string;
  headline?: string;
  bio?: string;
  isApproved?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  orderIndex: number;
  durationMinutes: number;
  videoUrl?: string;
  hlsUrl?: string;
  videoProcessing?: string;
  isFreePreview: boolean;
  quiz?: {
    id: string;
    title: string;
  };
}

export interface Module {
  id: string;
  title: string;
  description?: string;
  orderIndex: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  thumbnail?: string;
  price: number | string;
  isFree: boolean;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  categoryId: string;
  category?: Category;
  instructorId: string;
  instructor?: User;
  tags: string[];
  requirements: string[];
  learningOutcomes: string[];
  modules?: Module[];
  totalLessons?: number;
  totalDuration?: number;
  averageRating?: number;
  reviewCount?: number;
  enrollmentCount?: number;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  progressPercent: number;
  isCompleted: boolean;
  completedAt?: string;
  enrolledAt: string;
  course: Course;
  totalLessons?: number;
}

export interface LiveClass {
  id: string;
  title: string;
  description?: string;
  courseId: string;
  course?: Course;
  instructorId: string;
  instructor?: User;
  roomName: string;
  startTime: string;
  durationMinutes: number;
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'CANCELLED';
  recordingUrl?: string;
}
