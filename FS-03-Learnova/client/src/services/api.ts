const API_BASE = '/api';

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('learnova_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials: any) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (details: any) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (profile: any) => apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(profile) }),

  // Courses
  getCourses: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiRequest(`/courses${query}`);
  },
  getCourseBySlug: (slug: string) => apiRequest(`/courses/slug/${slug}`),
  createCourse: (courseData: any) => apiRequest('/courses', { method: 'POST', body: JSON.stringify(courseData) }),
  getInstructorCourses: () => apiRequest('/courses/instructor/mine'),

  // Enrollments
  enroll: (courseId: string) => apiRequest('/enrollments', { method: 'POST', body: JSON.stringify({ courseId }) }),
  getMyEnrollments: () => apiRequest('/enrollments/my'),

  // Lessons & Learning
  getLesson: (lessonId: string) => apiRequest(`/lessons/${lessonId}`),
  updateLessonProgress: (lessonId: string, progress: any) =>
    apiRequest(`/lessons/${lessonId}/progress`, { method: 'POST', body: JSON.stringify(progress) }),

  // Quizzes
  submitQuiz: (quizId: string, answers: Record<string, string>) =>
    apiRequest(`/quizzes/${quizId}/submit`, { method: 'POST', body: JSON.stringify({ answers }) }),

  // Live Classes
  getLiveClasses: () => apiRequest('/live-classes'),
  getLiveClassById: (id: string) => apiRequest(`/live-classes/${id}`),
  createLiveClass: (data: any) => apiRequest('/live-classes', { method: 'POST', body: JSON.stringify(data) }),
  joinLiveClass: (id: string) => apiRequest(`/live-classes/${id}/join`, { method: 'POST' }),
  sendLiveChatMessage: (id: string, message: string) =>
    apiRequest(`/live-classes/${id}/messages`, { method: 'POST', body: JSON.stringify({ message }) }),

  // Instructor Stats
  getInstructorAnalytics: () => apiRequest('/instructor/analytics'),

  // Admin
  getAdminStats: () => apiRequest('/admin/stats'),
  getAdminUsers: () => apiRequest('/admin/users'),
  toggleUserApproval: (userId: string) => apiRequest(`/admin/users/${userId}/approve`, { method: 'PATCH' }),
};
