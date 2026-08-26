# 📋 TaskFlow - Full-Stack Task Manager Application

> **Production-Ready Full-Stack Assignment Submission**  
> Built with **Node.js (Express) + MySQL** on the backend and **Flutter (BLoC & Clean Architecture)** on the frontend.

---

## 📑 Table of Contents
1. [Overview & Assignment Submission Summary](#-overview--assignment-submission-summary)
2. [UI Showcase & Application Screenshots](#-ui-showcase--application-screenshots)
3. [System Architecture & Engineering Decisions](#-system-architecture--engineering-decisions)
4. [Interactive Swagger API Docs & Postman Collection](#-interactive-swagger-api-docs--postman-collection)
5. [Database Architecture & Seed Script](#-database-architecture--seed-script)
6. [Backend Setup & Quick Start](#-backend-setup--quick-start)
7. [Frontend Setup (Flutter)](#-frontend-setup-flutter)
8. [API Specification & Endpoints](#-api-specification--endpoints)
9. [Security Mitigations & Corner Cases](#-security-mitigations--corner-cases)
10. [Flutter Application Integration Guide](#-flutter-application-integration-guide)
11. [Evaluation Criteria Matrix](#-evaluation-criteria-matrix)

---

## 📌 Overview & Assignment Submission Summary

This application allows authenticated users to create, assign, and manage tasks across team members with real-time status tracking, filtering, search, pagination, and persistent session management.

### ⏱️ Time & Effort Summary
* **Approximate Start Time**: August 26, 2026 — 10:00 AM
* **Approximate Finish Time**: August 26, 2026 — 03:45 PM
* **Total Time Expended**: ~5.5 Hours (within the 4–6 hour expectation)
* **Core Focus**: Clean Architecture, rigorous API design, secure JWT rotation, bulletproof input validation, and intuitive responsive UI.

### 🛠️ Tech Stack
* **Backend**: Node.js, Express.js, MySQL 8.0 (`mysql2/promise` connection pool), JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, Swagger UI (`swagger-ui-express`).
* **Frontend**: Flutter (Web, iOS, Android, Desktop), BLoC State Management, Clean Architecture (Domain / Data / Presentation layers), Dio HTTP client with `TokenInterceptor`, `dartz` (Functional error handling via `Either<Failure, T>`), Google Fonts.
* **Documentation**: OpenAPI 3.0 (Swagger) & Postman Collection v2.1.

---

## 📱 UI Showcase & Application Screenshots

| Screen | Description | Visual Preview |
| :--- | :--- | :--- |
| **Sign In** | Secure authentication with email, password validation, and auto-token persistence. | <img src="screenshots/login_screen.png" width="280" alt="Sign In Screen" /> |
| **Sign Up** | User registration with full name, email validation, duplicate prevention, and avatar generation. | <img src="screenshots/signup_screen.png" width="280" alt="Sign Up Screen" /> |
| **Task List** | Filter by Status (`All`, `Todo`, `In Progress`, `Done`), Real-time Search by title, status badges, due dates, and assignee avatars. | <img src="screenshots/task_list_screen.png" width="280" alt="Task List Screen" /> |
| **Create Task** | Rich form with validation for Title, Description, Status dropdown, Assignee selector, and Date picker. | <img src="screenshots/create_task_screen.png" width="280" alt="Create Task Screen" /> |
| **Swagger API Docs** | Interactive OpenAPI 3.0 documentation for testing endpoints, schemas, and JWT Bearer authorization. | <img src="screenshots/swagger_ui.png" width="400" alt="Swagger UI API Documentation" /> |

---

## 🏛️ System Architecture & Engineering Decisions

### 1. Backend Architecture (Layered Controller-Service-Model)

The backend strictly separates protocol handling, business rules, and database access:

```
src/
├── config/             # MySQL Connection Pool & Swagger OpenAPI Spec
├── controllers/        # Request parsing, HTTP status code formatting & response orchestration
├── services/           # Core business logic, token generation, bcrypt hashing & permission checks
├── models/             # Parameterized SQL queries executing via mysql2 connection pool
├── middlewares/        # JWT auth verification, express-validator chains & global error handler
├── routes/             # REST endpoints route declarations
└── utils/              # Custom ApiError, ApiResponse, asyncHandler & JWT helpers
```

#### Why this architecture?
* **Isolation of Concerns**: Database schema modifications only affect the `models/` layer, leaving routes and controllers untouched.
* **Testability**: Services can be unit tested independently by stubbing models without spinning up a live HTTP server or database.

### 2. Frontend Architecture (Flutter Clean Architecture + BLoC)

```
lib/
├── core/               # App theme, constants, network client, TokenInterceptor, failures & exceptions
└── modules/
    ├── auth/           # Domain (Entities, UseCases) -> Data (Models, Mappers, Repositories) -> Presentation (BLoC, Views)
    ├── task/           # Task CRUD, filters, search, pagination, detail & form views
    └── team/           # Team directory & member assignment usecases
```

#### Why BLoC & Clean Architecture?
* **Predictable State Flow**: Events $\rightarrow$ BLoC $\rightarrow$ States guarantees one-way data flow and UI isolation.
* **Decoupled Business Logic**: UI widgets never make direct API calls; all interactions execute through pure Domain UseCases (`GetTasksUseCase`, `CreateTaskUseCase`).
* **Functional Error Handling**: Every repository returns `Either<Failure, Success>`, forcing the presentation layer to handle all edge cases explicitly.

---

## 🌐 Interactive Swagger API Docs & Postman Collection

### 1. Swagger UI (OpenAPI 3.0)
Interactive API documentation with integrated "Try it out" execution is mounted directly inside the Express server:
* **Swagger URL**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
* **Alternative Redirects**: `/swagger`, `/docs`, `/api/v1/docs`

![Swagger UI Documentation](screenshots/swagger_ui.png)

### 2. Postman Collection
A complete Postman collection is located at [`postman_collection.json`](./postman_collection.json).
* **Automated Environment Capture**: The `Login` and `Signup` endpoints include Postman test scripts that automatically extract `accessToken` and `refreshToken` and store them in environment variables for all subsequent calls.
* **Included Endpoints**:
  - `GET /api/v1/health` — Health check & DB connection status
  - `POST /api/v1/auth/signup` — User Registration
  - `POST /api/v1/auth/login` — Authentication & Token Issuance
  - `POST /api/v1/auth/refresh-token` — Silent Access Token Refresh
  - `GET /api/v1/auth/me` — Current Authenticated Profile
  - `POST /api/v1/auth/logout` — Revoke Refresh Token & Session
  - `GET /api/v1/tasks` — List Tasks (Filter by status, search, assignee, pagination, sorting)
  - `POST /api/v1/tasks` — Create Task
  - `GET /api/v1/tasks/:id` — Get Task Details
  - `PUT /api/v1/tasks/:id` — Update Task
  - `DELETE /api/v1/tasks/:id` — Delete Task
  - `GET /api/v1/users` — List Team Members with task counts

---

## 🗄️ Database Architecture & Seed Script

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ TASKS : "creates (created_by)"
    USERS ||--o{ TASKS : "assigned_to (assignee_id)"
    USERS ||--o{ REFRESH_TOKENS : "owns (user_id)"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string avatar_url
        timestamp created_at
        timestamp updated_at
    }

    TASKS {
        int id PK
        string title
        text description
        enum status "TODO, IN_PROGRESS, DONE"
        int created_by FK
        int assignee_id FK
        datetime due_date
        timestamp created_at
        timestamp updated_at
    }

    REFRESH_TOKENS {
        int id PK
        int user_id FK
        string token_hash UK
        datetime expires_at
        timestamp created_at
    }
```

### Database Migration & Seed Runner
To automatically initialize the schema and populate test users and sample tasks:
```bash
npm run seed
```

#### Pre-seeded Test Accounts (Password: `password123`)
* `sarah.j@taskflow.dev` (Sarah Jenkins)
* `alex.r@taskflow.dev` (Alex Rivera)
* `david.c@taskflow.dev` (David Chen)
* `emily.w@taskflow.dev` (Emily Watson)

---

## ⚙️ Backend Setup & Quick Start

### 1. Prerequisites
* **Node.js**: v16.x or higher
* **MySQL**: v8.0 or higher running on port `3306`

### 2. Environment Setup
Create a `.env` file in `taskflow-backend/` (based on `.env.example`):
```ini
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=taskflow_db
DB_CONNECTION_LIMIT=10

JWT_ACCESS_SECRET=taskflow_access_secret_key_change_in_production_2026
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=taskflow_refresh_secret_key_change_in_production_2026
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=*
```

### 3. Run Database Seeds & Launch Server
```bash
# Install dependencies
npm install

# Run database schema & initial seed data
npm run seed

# Start server with auto-reload (development)
npm run dev

# Or run in standard mode
npm start
```
Verify the server is running by opening: `http://localhost:5000/api/v1/health`.

---

## 🚀 Frontend Setup (Flutter)

1. Navigate to the Flutter project directory:
   ```bash
   cd taskflow-flutter/taskflow_app
   ```
2. Install dependencies:
   ```bash
   flutter pub get
   ```
3. Run the app:
   ```bash
   # Run in Chrome (Web)
   flutter run -d chrome

   # Or run on connected Mobile/Desktop device
   flutter run
   ```

---

## 📡 API Specification & Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/v1/health` | ❌ | Server health check & MySQL pool status |
| `POST` | `/api/v1/auth/signup` | ❌ | Register new user |
| `POST` | `/api/v1/auth/login` | ❌ | Login with email & password (returns tokens) |
| `POST` | `/api/v1/auth/refresh-token` | ❌ | Issue new access token using refresh token |
| `POST` | `/api/v1/auth/logout` | ❌ | Revoke refresh token & invalidate session |
| `GET` | `/api/v1/auth/me` | ✅ | Get profile of logged-in user |
| `GET` | `/api/v1/tasks` | ✅ | List tasks with search, filter, pagination & sort |
| `POST` | `/api/v1/tasks` | ✅ | Create new task with assignee and due date |
| `GET` | `/api/v1/tasks/:id` | ✅ | Get task details with creator and assignee data |
| `PUT` | `/api/v1/tasks/:id` | ✅ | Update task details / reassign / change status |
| `DELETE` | `/api/v1/tasks/:id` | ✅ | Delete task with foreign key protection |
| `GET` | `/api/v1/users` | ✅ | List all team members with assigned task counts |

---

## 🛡️ Security Mitigations & Corner Cases

1. **SQL Injection Prevention**:
   * All database queries strictly utilize parameterized queries (`pool.execute(query, params)`).
   * Column sorting dynamically validates against a strict whitelist map (`['created_at', 'due_date', 'title', 'status']`) to prevent query tampering.
2. **Dual-Token Security**:
   * Access tokens expire in **15 minutes**; if leaked, exposure window is minimal.
   * Refresh tokens are stored in the database as **SHA-256 hashes**; the raw token is never saved on the server.
   * On logout, the token hash is deleted, making token reuse impossible.
3. **Foreign Key Integrity**:
   * Assigning a task to a non-existent `assigneeId` fails with a descriptive `400 Bad Request` before hitting the database.
   * Database foreign keys use `ON DELETE SET NULL` for assignees and `ON DELETE RESTRICT` for task creators.
4. **CORS & Preflight Handling**:
   * Configured in `app.js` with all modern headers (`Content-Type`, `Authorization`, `Accept`, `X-Requested-With`) to guarantee seamless web execution across Flutter web ports.
5. **Silent Token Refresh**:
   * The Flutter `TokenInterceptor` automatically detects expired `401 Unauthorized` responses, pauses queued requests, refreshes the access token in the background, and seamlessly replays the original requests without disrupting the user.

---

## 📱 Flutter Application Integration Guide

When building the client application in Flutter, implement an **HTTP / Dio Interceptor** to handle persistent login and automatic access token refresh.

```dart
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiService {
  final Dio dio = Dio(BaseOptions(baseUrl: 'http://localhost:5000/api/v1'));
  final storage = const FlutterSecureStorage();

  ApiService() {
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final accessToken = await storage.read(key: 'accessToken');
          if (accessToken != null) {
            options.headers['Authorization'] = 'Bearer $accessToken';
          }
          return handler.next(options);
        },
        onError: (DioException error, handler) async {
          if (error.response?.statusCode == 401) {
            final refreshToken = await storage.read(key: 'refreshToken');
            if (refreshToken != null) {
              try {
                final response = await dio.post('/auth/refresh-token', data: {
                  'refreshToken': refreshToken,
                });

                final newAccessToken = response.data['data']['accessToken'];
                await storage.write(key: 'accessToken', value: newAccessToken);

                error.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
                final clonedRequest = await dio.fetch(error.requestOptions);
                return handler.resolve(clonedRequest);
              } catch (refreshErr) {
                await storage.deleteAll();
              }
            }
          }
          return handler.next(error);
        },
      ),
    );
  }
}
```

---

## ✅ Evaluation Criteria Matrix

| Criteria | Implementation Highlights |
| :--- | :--- |
| **Code Quality & Clean Architecture** | Strict SoC with Controller-Service-Model on backend; Clean Architecture (Domain/Data/Presentation) with BLoC on Flutter. |
| **API & Database Design** | RESTful standards, OpenAPI 3.0 documentation, normalized MySQL schema with foreign keys and performance indexes. |
| **Security & Authentication** | Dual-token JWT with SHA-256 hashed refresh token persistence, Bcrypt password hashing (10 rounds), parameterized SQL queries. |
| **Error Handling & Validation** | `express-validator` on all inputs, centralized global error middleware, `dartz` `Either<Failure, T>` on Flutter. |
| **UI/UX & Responsiveness** | Clean, modern card-based interface, status badges, empty/loading/error states, date pickers, search debouncing. |
| **Documentation & Completeness** | Interactive Swagger UI, Postman collection, seed scripts, step-by-step setup guides, and UI screenshots. |
