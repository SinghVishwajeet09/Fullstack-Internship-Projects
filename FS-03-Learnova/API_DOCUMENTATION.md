# Learnova REST API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require an `Authorization: Bearer <token>` header.

---

## 🔐 Authentication & Profile

### `POST /auth/register`
Create a new user account.
- **Body**: `{ "email": "user@example.com", "password": "password123", "firstName": "John", "lastName": "Doe", "role": "STUDENT" }`
- **Response**: `201 Created` with JWT token and user payload.

### `POST /auth/login`
Authenticate existing user.
- **Body**: `{ "email": "student@learnova.edu", "password": "password123" }`
- **Response**: `200 OK` with JWT token and user payload.

### `GET /auth/me` *(Protected)*
Retrieve current authenticated user session and profile.

### `PUT /auth/profile` *(Protected)*
Update user profile and headline.
- **Body**: `{ "firstName": "Sarah", "lastName": "Connor", "headline": "DevOps Engineer", "bio": "..." }`

---

## 📚 Courses & Curricula

### `GET /courses`
List all published courses with optional filtering and sorting.
- **Query Params**:
  - `search`: Filter by keyword.
  - `category`: Filter by category slug.
  - `level`: `BEGINNER` | `INTERMEDIATE` | `ADVANCED`
  - `sort`: `recent` | `price-low` | `price-high` | `title`

### `GET /courses/slug/:slug`
Retrieve comprehensive course details including modules, lessons, instructor details, and reviews.

### `POST /courses` *(Protected: INSTRUCTOR or ADMIN)*
Create a new course.
- **Body**: `{ "title": "New Course", "description": "...", "categoryId": "cat-tech", "price": 49.00, "level": "BEGINNER" }`

### `GET /courses/instructor/mine` *(Protected: INSTRUCTOR or ADMIN)*
Retrieve courses authored by the authenticated instructor.

---

## 🎓 Enrollments & Learning

### `POST /enrollments` *(Protected)*
Enroll authenticated user into a course.
- **Body**: `{ "courseId": "uuid" }`
- Automatically generates a Stripe test transaction and enrollment record.

### `GET /enrollments/my` *(Protected)*
Retrieve all course enrollments for the logged-in student, including completion percentages.

### `GET /lessons/:id` *(Protected)*
Retrieve lesson details, video streaming URL, and attached quiz questions.

### `POST /lessons/:id/progress` *(Protected)*
Update lesson watch state.
- **Body**: `{ "isCompleted": true, "lastPositionSeconds": 120 }`
- Automatically recalculates overall course progress and triggers certificate issuance if completion reaches 100%.

---

## 📝 Quizzes & Assessments

### `POST /quizzes/:quizId/submit` *(Protected)*
Submit answers for automatic grading.
- **Body**: `{ "answers": { "questionId": "selectedOptionId" } }`
- **Response**: `200 OK` with score percentage, pass/fail status, and explanation breakdown.

---

## 📹 Live Classes & Chat

### `GET /live-classes`
Retrieve all scheduled live cohort sessions.

### `GET /live-classes/:id` *(Protected)*
Retrieve live class room information and synchronized chat transcript.

### `POST /live-classes/:id/join` *(Protected)*
Generate LiveKit access token with publisher/subscriber grants based on role.

### `POST /live-classes/:id/messages` *(Protected)*
Send a real-time message to the live classroom.
- **Body**: `{ "message": "Can you explain the strangler pattern again?" }`

---

## 📊 Instructor & Admin

### `GET /instructor/analytics` *(Protected: INSTRUCTOR or ADMIN)*
Retrieve lifetime earnings, student enrollment counts, monthly chart datasets, and transaction logs.

### `GET /admin/stats` *(Protected: ADMIN)*
Platform-wide metrics: total users, courses, enrollments, and platform commissions.

### `GET /admin/users` *(Protected: ADMIN)*
List all users with roles and enrollment counts.

### `PATCH /admin/users/:id/approve` *(Protected: ADMIN)*
Toggle instructor account approval status.
