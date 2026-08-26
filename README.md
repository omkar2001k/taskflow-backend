# 📋 TaskFlow REST API - Backend Architecture & Documentation

> **Full-Stack Task Manager Assignment — Backend REST API**  
> Built with **Node.js, Express.js, MySQL 8.0**, Dual-Token **JWT Authentication** (Access & Refresh), **Bcrypt**, **Swagger UI**, and **Postman Collection**.

---

## 📑 Table of Contents
1. [Assignment Overview & Submission Summary](#-assignment-overview--submission-summary)
2. [Interactive Swagger API Documentation & Screenshots](#-interactive-swagger-api-documentation--screenshots)
3. [Postman Collection Integration & Automated Auth Flow](#-postman-collection-integration--automated-auth-flow)
4. [Architecture & Design Decisions](#-architecture--design-decisions)
5. [Database Architecture & Automated Seed Runner](#-database-architecture--automated-seed-runner)
6. [Step-by-Step Server Startup Guide](#-step-by-step-server-startup-guide)
7. [REST API Specification](#-rest-api-specification)
8. [Edge Cases, Validation & Security Mitigations](#-edge-cases-validation--security-mitigations)
9. [Evaluation Criteria Compliance Matrix](#-evaluation-criteria-compliance-matrix)

---

## 📌 Assignment Overview & Submission Summary

This backend serves as the core API engine for the TaskFlow application, powering full-stack clients (such as Flutter) to manage users, teams, and tasks with granular status workflows, assignee management, search, filtering, and token lifecycle handling.

### ⏱️ Time & Effort Summary
* **Approximate Start Time**: August 26, 2026 — 10:00 AM
* **Approximate Finish Time**: August 26, 2026 — 03:45 PM
* **Total Time Expended**: ~5.5 Hours (within the 4–6 hour expectation)
* **Core Focus**: Layered architecture, connection pooling, SQL injection prevention, strict input validation, self-documenting OpenAPI specification, and dual-token session security.

### 🛠️ Technology Stack
* **Runtime & Framework**: Node.js, Express.js
* **Database**: MySQL 8.0 (`mysql2/promise` connection pool)
* **Security & Auth**: JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Security Headers (`helmet`), CORS (`cors`)
* **Validation**: `express-validator` with centralized field-level error mapping
* **Documentation & Testing**: Swagger UI (`swagger-ui-express` / OpenAPI 3.0), Postman Collection v2.1

---

## 🌐 Interactive Swagger API Documentation & Screenshots

The backend features **native OpenAPI 3.0 Swagger UI** mounted directly on the server instance. When the server is running, the interactive documentation is accessible in real-time in the browser.

* **Live Local Swagger URL**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
* **Convenience Redirects**: `http://localhost:5000/swagger`, `http://localhost:5000/docs`, `http://localhost:5000/api/v1/docs`

### 📸 Swagger UI Visual Verification

#### 1. Authentication & Health Check Endpoints
Displays Server Health monitoring and the complete authentication suite (Signup, Login, Token Refresh, Profile, Logout) with JWT Bearer authorization support:

<img width="1920" height="967" alt="image" src="https://github.com/user-attachments/assets/55084567-6047-453b-8bc7-e7a630684842" />


#### 2. Team Members, Task Management CRUD & Schemas
Displays Team Member listing, Task CRUD operations (Create, List with Filters/Search/Pagination, Details, Update, Delete), and strongly typed OpenAPI schemas:

<img width="1915" height="958" alt="image" src="https://github.com/user-attachments/assets/07360488-7905-4ea3-9d9f-cd00b4b467dd" />


---

## 📬 Postman Collection Integration & Automated Auth Flow

A complete, production-ready Postman collection is committed directly in the root directory: [`postman_collection.json`](./postman_collection.json).

### How to Import & Run in Postman:
1. Open the **Postman Desktop App** or **Postman Web**.
2. Click the **Import** button in the top-left corner.
3. Select or drag-and-drop [`postman_collection.json`](./postman_collection.json) from the repository root.
4. Set the environment variable `baseUrl` to `http://localhost:5000/api/v1` (or use the pre-configured collection defaults).

### ⚡ Automated Token Management in Postman
The `Login` and `Signup` requests in this collection contain pre-written test scripts:
```javascript
// Automatically executed on Login / Signup in Postman:
var jsonData = pm.response.json();
if (jsonData.data && jsonData.data.tokens) {
    pm.environment.set("accessToken", jsonData.data.tokens.accessToken);
    pm.environment.set("refreshToken", jsonData.data.tokens.refreshToken);
}
```
* **No manual copy-pasting of tokens is required**: Calling `Login` once automatically authenticates all subsequent protected requests (`/tasks`, `/users`, `/auth/me`).

---

## 🏛️ Architecture & Design Decisions

This backend implements a strict **Controller-Service-Model (Layered Architecture)** pattern ensuring complete **Separation of Concerns (SoC)**:

```
taskflow-backend/
├── database/
│   ├── schema.sql           # DDL schema (Tables, Foreign Keys, Indexes)
│   ├── seed.sql             # Sample users & tasks dataset
│   └── runSeed.js           # Automated database initialization script
├── src/
│   ├── config/
│   │   ├── db.js            # MySQL connection pool & health checker
│   │   └── swagger.js       # OpenAPI 3.0 document specification
│   ├── controllers/         # HTTP request unwrapping & response formatting
│   │   ├── auth.controller.js
│   │   ├── task.controller.js
│   │   └── user.controller.js
│   ├── services/            # Core business rules, password hashing, token logic
│   │   ├── auth.service.js
│   │   ├── task.service.js
│   │   └── user.service.js
│   ├── models/              # Parameterized SQL queries via connection pool
│   │   ├── user.model.js
│   │   ├── task.model.js
│   │   └── refreshToken.model.js
│   ├── middlewares/         # Auth verification, validation & centralized error handling
│   │   ├── auth.middleware.js
│   │   ├── validate.middleware.js
│   │   └── error.middleware.js
│   ├── routes/              # Express route declarations & validator chains
│   │   ├── auth.routes.js
│   │   ├── task.routes.js
│   │   ├── user.routes.js
│   │   └── index.js
│   ├── utils/               # Custom ApiError, ApiResponse, asyncHandler, JWT helpers
│   ├── app.js               # Express application initialization & middleware setup
│   └── server.js            # Entrypoint & HTTP server listener
├── screenshots/             # Visual proofs of Swagger UI & Frontend screens
├── postman_collection.json  # Complete Postman Collection v2.1
├── package.json             # Dependencies & scripts
└── README.md                # Project documentation
```

### Key Engineering Decisions
1. **Connection Pooling (`mysql2/promise`)**: Reuses open database sockets across concurrent requests, reducing TCP handshake overhead and avoiding connection exhaustion under high traffic.
2. **Dual-Token Authentication Lifecycle**:
   - **Access Token**: Short-lived (15 minutes), stateless verification via `JWT_ACCESS_SECRET`.
   - **Refresh Token**: Long-lived (7 days), stored as a cryptographic SHA-256 hash in MySQL `refresh_tokens` table for instant server-side revocation on logout.
3. **Prepared Statements**: All database operations use `pool.execute(query, [params])` to eliminate SQL injection vulnerabilities.
4. **Centralized Error Handling**: Custom `ApiError` class and global error middleware catch synchronous and asynchronous errors without server crashes.

---

## 🗄️ Database Architecture & Automated Seed Runner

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

### MySQL Workbench Database Verification & Schema Proof
Visual verification of `taskflow_db` initialized in MySQL Workbench showing the relational tables (`users`, `tasks`, `refresh_tokens`), columns, and foreign keys:

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2d50835d-0182-46e5-a714-b9c9ec2a83b8" />


```sql
-- Quick verification queries in MySQL Workbench:
USE taskflow_db;

-- 1. View all registered users (Team Members)
SELECT id, name, email, avatar_url, created_at FROM users;

-- 2. View all seeded tasks with creator and assignee names JOINed
SELECT 
  t.id, 
  t.title, 
  t.status, 
  t.due_date, 
  creator.name AS created_by, 
  assignee.name AS assigned_to 
FROM tasks t
JOIN users creator ON t.created_by = creator.id
LEFT JOIN users assignee ON t.assignee_id = assignee.id;
```

### Running Automated Migrations & Seeds
Execute the seed runner to automatically create tables, foreign keys, indexes, and initial test data:
```bash
npm run seed
```

#### Pre-seeded Test Accounts (Password for all: `password123`)
* `sarah.j@taskflow.dev` (Sarah Jenkins)
* `alex.r@taskflow.dev` (Alex Rivera)
* `david.c@taskflow.dev` (David Chen)
* `emily.w@taskflow.dev` (Emily Watson)

---

## 🚀 Step-by-Step Server Startup Guide

### 1. Prerequisites
* **Node.js**: v16.x or higher
* **MySQL**: v8.0 or higher running on port `3306`

### 2. Configure Environment (`.env`)
Create a `.env` file in the project root:
```ini
# Server Configuration
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=taskflow_db
DB_CONNECTION_LIMIT=10

# JWT Configuration
JWT_ACCESS_SECRET=taskflow_access_secret_key_change_in_production_2026
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=taskflow_refresh_secret_key_change_in_production_2026
JWT_REFRESH_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=*
```

### 3. Install Dependencies & Seed Database
```bash
# 1. Install NPM packages
npm install

# 2. Run Database Schema & Seeds
npm run seed
```

### 4. Start the REST API Server
```bash
# Start in development mode with nodemon (auto-reload on change)
npm run dev

# Or start standard production server
npm start
```

### 5. Verify Successful Startup
When the server starts, the console displays:
```text
=======================================================
🚀 TaskFlow REST API server running on port: 5000
🌐 Environment: development
🔗 Health check: http://localhost:5000/api/v1/health
📚 API Docs: http://localhost:5000/api-docs
=======================================================
```
* **Health Check**: Open [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health) to confirm DB connectivity.
* **Swagger UI**: Open [http://localhost:5000/api-docs](http://localhost:5000/api-docs) to test endpoints interactively.

---

## 📡 REST API Specification

| Method | Endpoint | Auth | Description | Query / Body Parameters |
| :--- | :--- | :---: | :--- | :--- |
| `GET` | `/api/v1/health` | ❌ | Server health & DB connection status | None |
| `POST` | `/api/v1/auth/signup` | ❌ | User Registration | `{ name, email, password }` |
| `POST` | `/api/v1/auth/login` | ❌ | Authenticate & Issue Tokens | `{ email, password }` |
| `POST` | `/api/v1/auth/refresh-token` | ❌ | Issue New Access Token | `{ refreshToken }` |
| `POST` | `/api/v1/auth/logout` | ❌ | Revoke Refresh Token & Session | `{ refreshToken }` |
| `GET` | `/api/v1/auth/me` | ✅ | Get Current Authenticated Profile | Header: `Bearer <token>` |
| `GET` | `/api/v1/users` | ✅ | List All Team Members with task counts | Header: `Bearer <token>` |
| `GET` | `/api/v1/tasks` | ✅ | List Tasks (Search, Filter, Paginate, Sort) | `status`, `search`, `assigneeId`, `page`, `limit`, `sortBy`, `sortOrder` |
| `POST` | `/api/v1/tasks` | ✅ | Create Task with Assignee & Due Date | `{ title, description, status, assigneeId, dueDate }` |
| `GET` | `/api/v1/tasks/:id` | ✅ | Get Task Details (with JOINed user info) | Path: `id` |
| `PUT` | `/api/v1/tasks/:id` | ✅ | Update Task / Reassign / Change Status | Path: `id`, Body: partial fields |
| `DELETE` | `/api/v1/tasks/:id` | ✅ | Delete Task | Path: `id` |

---

## 🛡️ Edge Cases, Validation & Security Mitigations

1. **SQL Injection**: Prevented through 100% prepared statements (`pool.execute()`). Dynamic order-by columns are whitelisted against an allowed column dictionary.
2. **Duplicate Registration**: Caught at database level (`ER_DUP_ENTRY`) and transformed into a descriptive `409 Conflict` HTTP response.
3. **Invalid Assignee Handling**: Before creating/updating a task, the service validates that the target `assigneeId` exists in the `users` table, returning `400 Bad Request` if invalid.
4. **Token Expiry Differentiation**: Expired access tokens return `401 Unauthorized` with `TokenExpiredError` identifier, allowing frontend HTTP interceptors to trigger silent token refresh.
5. **CORS Compatibility**: CORS middleware in `app.js` is configured with `['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']` to support Flutter Web and browser-based HTTP clients without preflight blocking.
6. **Graceful Shutdown**: Listens to `SIGTERM` and `SIGINT` signals to gracefully close HTTP listeners and terminate MySQL connection pools cleanly before exiting.

---

## ✅ Evaluation Criteria Compliance Matrix

| Criteria | Implementation Highlights |
| :--- | :--- |
| **Code Quality & Architecture** | Strict Layered Architecture (Controller-Service-Model), modular routing, zero monolithic files. |
| **API & Database Design** | RESTful conventions, standard HTTP status codes (`200`, `201`, `400`, `401`, `404`, `409`, `500`), relational foreign keys. |
| **Security & Authentication** | Dual-token JWT with SHA-256 hashed refresh token storage in DB, bcrypt password hashing (10 salt rounds), SQL parameterization. |
| **Validation & Error Handling** | `express-validator` middleware with field-specific errors, custom `ApiError` class, centralized error catching. |
| **Documentation & Completeness** | Live interactive Swagger UI ([/api-docs](http://localhost:5000/api-docs)), complete Postman collection ([postman_collection.json](./postman_collection.json)), and automated seed scripts (`npm run seed`). |
