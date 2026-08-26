# TaskFlow Backend - Production-Grade Task Manager REST API

A scalable, secure, and production-ready Node.js REST API built with Express, MySQL, JWT (Access & Refresh Tokens), and bcrypt password hashing. Designed specifically to power full-stack Task Management client applications like **Flutter**.

---

## 📐 Table of Contents
1. [Architecture & Folder Structure](#-architecture--folder-structure)
2. [Core Features & Engineering Decisions](#-core-features--engineering-decisions)
3. [Database Setup & MySQL Workbench Walkthrough](#-database-setup--mysql-workbench-walkthrough)
4. [Environment Configuration](#-environment-configuration)
5. [Quick Start Guide](#-quick-start-guide)
6. [API Endpoints Documentation](#-api-endpoints-documentation)
7. [Edge Cases & Security Mitigations](#-edge-cases--security-mitigations)
8. [Flutter Application Integration Guide](#-flutter-application-integration-guide)
9. [Interview & Teaching Q&A Section](#-interview--teaching-qa-section)

---

## 📁 Architecture & Folder Structure

This backend follows the **Controller-Service-Model (Layered Architecture)** pattern, ensuring strict **Separation of Concerns (SoC)**:

```
taskflow-backend/
├── database/
│   ├── schema.sql           # DDL SQL Script for database tables & indexes
│   └── seed.sql             # Initial seed dataset with test users & tasks
├── src/
│   ├── config/
│   │   └── db.js            # MySQL mysql2/promise connection pool & health check
│   ├── controllers/         # HTTP request/response & status code handlers
│   │   ├── auth.controller.js
│   │   ├── task.controller.js
│   │   └── user.controller.js
│   ├── services/            # Core business logic, token issuing & hash verification
│   │   ├── auth.service.js
│   │   ├── task.service.js
│   │   └── user.service.js
│   ├── models/              # Data Access Layer executing parameterized SQL queries
│   │   ├── user.model.js
│   │   ├── task.model.js
│   │   └── refreshToken.model.js
│   ├── middlewares/         # Auth verification, input validation & global error catchers
│   │   ├── auth.middleware.js
│   │   ├── validate.middleware.js
│   │   └── error.middleware.js
│   ├── routes/              # Express API route declarations & express-validator chains
│   │   ├── auth.routes.js
│   │   ├── task.routes.js
│   │   ├── user.routes.js
│   │   └── index.js
│   ├── utils/               # Custom ApiError, ApiResponse, asyncHandler, & JWT helpers
│   │   ├── apiError.js
│   │   ├── apiResponse.js
│   │   ├── asyncHandler.js
│   │   └── jwt.js
│   ├── app.js               # Express application initialization & middleware mounting
│   └── server.js            # Application entrypoint & HTTP server listener
├── .env.example             # Template for environment variables
├── .gitignore               # Git ignored files (node_modules, .env, logs)
├── package.json             # NPM dependencies & npm scripts
└── README.md                # Technical documentation & setup guide
```

---

## 🚀 Core Features & Engineering Decisions

### 1. Dual Token JWT Authentication (Access + Refresh Tokens)
- **Access Token**: Short-lived (15 minutes). Signed with `JWT_ACCESS_SECRET`. Used in `Authorization: Bearer <token>` header for stateless request authentication.
- **Refresh Token**: Long-lived (7 days). Signed with `JWT_REFRESH_SECRET`. Stored as a cryptographic SHA-256 hash in the `refresh_tokens` MySQL table. Allows persistent user login and instant server-side revocation on logout.

### 2. Connection Pooling (`mysql2/promise`)
Instead of opening/closing single DB connections per HTTP request (which causes high TCP overhead and connection exhaustion under load), we utilize `mysql2.createPool()`.
- Reuses database sockets across concurrent incoming requests.
- Handles unexpected DB connection drops automatically.
- Utilizes prepared statements (`pool.execute()`) to prevent SQL Injection.

### 3. Centralized Error Handling & Input Validation
- Global Express error middleware intercepts all unhandled errors.
- Automatically translates MySQL error codes (e.g. `ER_DUP_ENTRY` -> `409 Conflict`, `ER_NO_REFERENCED_ROW` -> `400 Bad Request`).
- Request input validation using `express-validator` returns structured `400 Bad Request` payloads detailing failing fields.

---

## 🛢️ Database Setup & MySQL Workbench Walkthrough

### Step-by-Step MySQL Workbench Connection (Addressing Image #2)

In MySQL Workbench's **Connect to Database** dialog window:
1. **Connection Method**: Select `Standard (TCP/IP)`.
2. **Hostname**: Enter `127.0.0.1` (or `localhost`).
3. **Port**: Enter `3306` (default MySQL port).
4. **Username**: Enter `root` (or your configured database user).
5. **Password**: Click **Store in Vault ...**, enter your MySQL root password, and click **OK**.
6. **Default Schema**: Leave blank or enter `taskflow_db`.
7. Click **Test Connection**. You should see *"Successfully made the MySQL connection"*.

```
┌────────────────────────────────────────────────────────────┐
│                    Connect to Database                     │
├────────────────────────────────────────────────────────────┤
│ Stored Connection: [ Local Instance MySQL ]                │
│ Connection Method: Standard (TCP/IP)                       │
│ Parameters:                                                │
│   Hostname:  127.0.0.1              Port: 3306             │
│   Username:  root                                          │
│   Password:  [ Store in Vault ... ]                        │
│   Default Schema: taskflow_db                              │
└────────────────────────────────────────────────────────────┘
```

### Initializing Database Schema & Seed Data
Once connected in MySQL Workbench (or via MySQL CLI):

1. Open a new SQL Query tab.
2. Open and execute `database/schema.sql`:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Open and execute `database/seed.sql` to populate test users and sample tasks:
   ```bash
   mysql -u root -p < database/seed.sql
   ```

---

## ⚙️ Environment Configuration

Create a `.env` file in the project root (copied from `.env.example`):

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
JWT_ACCESS_SECRET=your_super_secret_access_key_2026
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_super_secret_refresh_key_2026
JWT_REFRESH_EXPIRES_IN=7d

# CORS Allowed Origins
CORS_ORIGIN=*
```

---

## 💻 Quick Start Guide

### Prerequisites
- **Node.js**: v16.x or higher
- **MySQL**: 8.0 or higher running locally on port 3306

### Installation & Execution
```bash
# 1. Install dependencies
npm install

# 2. Start development server (with nodemon auto-reload)
npm run dev

# 3. Start production server
npm start
```

Verify server health by opening `http://localhost:5000/api/v1/health`.

---

## 📡 API Endpoints Documentation

### Health Check Endpoint
#### `GET /api/v1/health`
- **Auth Required**: No
- **Response (200 OK)**:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "TaskFlow REST API is fully operational.",
  "data": {
    "status": "UP",
    "timestamp": "2026-08-24T23:55:00.000Z",
    "uptimeSeconds": 142,
    "database": {
      "status": "CONNECTED"
    }
  }
}
```

---

### Authentication Endpoints (`/api/v1/auth`)

#### 1. `POST /api/v1/auth/signup`
- **Auth Required**: No
- **Request Body**:
```json
{
  "name": "Sarah Jenkins",
  "email": "sarah.j@taskflow.dev",
  "password": "password123"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "Sarah Jenkins",
      "email": "sarah.j@taskflow.dev",
      "avatarUrl": "https://ui-avatars.com/api/?name=Sarah+Jenkins",
      "createdAt": "2026-08-24T23:55:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1Ni...",
      "refreshToken": "eyJhbGciOiJIUzI1Ni..."
    }
  }
}
```

#### 2. `POST /api/v1/auth/login`
- **Auth Required**: No
- **Request Body**:
```json
{
  "email": "sarah.j@taskflow.dev",
  "password": "password123"
}
```
- **Response (200 OK)**: Returns `user` profile and `accessToken` + `refreshToken`.

#### 3. `POST /api/v1/auth/refresh-token`
- **Auth Required**: No
- **Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1Ni..."
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Access token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiNEW_ACCESS_TOKEN..."
  }
}
```

#### 4. `POST /api/v1/auth/logout`
- **Auth Required**: No (Pass refreshToken in payload to revoke)
- **Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1Ni..."
}
```
- **Response (200 OK)**: Revokes the refresh token from MySQL `refresh_tokens` table.

---

### Team Members Endpoints (`/api/v1/users`)

#### `GET /api/v1/users`
- **Auth Required**: Yes (`Authorization: Bearer <access_token>`)
- **Response (200 OK)**: Returns list of team members with assigned task counts.

---

### Task Management Endpoints (`/api/v1/tasks`)

#### 1. `GET /api/v1/tasks`
- **Auth Required**: Yes (`Authorization: Bearer <access_token>`)
- **Query Parameters**:
  - `status`: Filter by `TODO`, `IN_PROGRESS`, `DONE`
  - `search`: Search title or description
  - `assigneeId`: Filter by assignee user ID
  - `page`: Page number (default: `1`)
  - `limit`: Items per page (default: `20`)
  - `sortBy`: Sort column (`created_at`, `due_date`, `title`, `status`)
  - `sortOrder`: `ASC` or `DESC`
- **Response (200 OK)**:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Tasks retrieved successfully",
  "data": {
    "tasks": [
      {
        "id": 1,
        "title": "Design Auth Flow Wireframes",
        "description": "Create Figma mockups for Flutter login screens.",
        "status": "DONE",
        "dueDate": "2026-08-26T23:55:00.000Z",
        "createdAt": "2026-08-24T23:55:00.000Z",
        "createdBy": {
          "id": 1,
          "name": "Sarah Jenkins",
          "email": "sarah.j@taskflow.dev",
          "avatarUrl": "https://ui-avatars.com/..."
        },
        "assignee": {
          "id": 2,
          "name": "Alex Rivera",
          "email": "alex.r@taskflow.dev",
          "avatarUrl": "https://ui-avatars.com/..."
        }
      }
    ]
  },
  "meta": {
    "totalItems": 5,
    "currentPage": 1,
    "totalPages": 1,
    "limit": 20
  }
}
```

#### 2. `POST /api/v1/tasks`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "title": "Build Flutter Auth Interceptor",
  "description": "Handle 401 response and automatically refresh access token.",
  "status": "IN_PROGRESS",
  "assigneeId": 2,
  "dueDate": "2026-08-28T18:00:00.000Z"
}
```

#### 3. `GET /api/v1/tasks/:id`
- **Auth Required**: Yes
- **Response (200 OK)**: Task details object.

#### 4. `PUT /api/v1/tasks/:id`
- **Auth Required**: Yes
- **Request Body**: Partial update object (`title`, `description`, `status`, `assigneeId`, `dueDate`).

#### 5. `DELETE /api/v1/tasks/:id`
- **Auth Required**: Yes
- **Response (200 OK)**: Deletes task.

---

## 🛡️ Edge Cases & Security Mitigations

1. **SQL Injection**: Prevented by using parameterized prepared statements (`pool.execute('SELECT ... WHERE id = ?', [id])`).
2. **Duplicate Email Error**: Caught at DB layer (`ER_DUP_ENTRY`) and converted to clear `409 Conflict` HTTP error.
3. **Invalid Assignee ID**: Validates that target user ID exists in `users` table prior to task assignment.
4. **Token Revocation**: Refresh tokens are stored hashed in DB. Logout immediately deletes token hash record, preventing unauthorized token re-use.
5. **Stale/Expired Token Handling**: Clean expiration errors returned (`401 Unauthorized` with `TokenExpiredError`), enabling seamless Flutter interceptor refresh.

---

## 📱 Flutter Application Integration Guide

When building the client application in Flutter, implement an **HTTP / Dio Interceptor** to handle persistent login and automatic access token refresh.

### Example Dio Interceptor Pattern in Flutter (`api_service.dart`)

```dart
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiService {
  final Dio dio = Dio(BaseOptions(baseUrl: 'http://10.0.2.2:5000/api/v1'));
  final storage = const FlutterSecureStorage();

  ApiService() {
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          // Attach Access Token to every outgoing HTTP request
          final accessToken = await storage.read(key: 'accessToken');
          if (accessToken != null) {
            options.headers['Authorization'] = 'Bearer $accessToken';
          }
          return handler.next(options);
        },
        onError: (DioException error, handler) async {
          // Detect 401 Unauthorized (Expired Access Token)
          if (error.response?.statusCode == 401) {
            final refreshToken = await storage.read(key: 'refreshToken');
            if (refreshToken != null) {
              try {
                // Request a new Access Token from backend
                final response = await dio.post('/auth/refresh-token', data: {
                  'refreshToken': refreshToken,
                });

                final newAccessToken = response.data['data']['accessToken'];
                await storage.write(key: 'accessToken', value: newAccessToken);

                // Retry the original failed HTTP request with new Access Token
                error.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
                final clonedRequest = await dio.fetch(error.requestOptions);
                return handler.resolve(clonedRequest);
              } catch (refreshErr) {
                // Refresh Token also expired -> Force User to Login
                await storage.deleteAll();
                // Navigate to Login Screen...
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

## 🎓 Interview & Teaching Q&A Section

### Q1: Why separate code into Controllers, Services, Models, and Middlewares?
**Answer**: This pattern enforces **Separation of Concerns (SoC)** and **Single Responsibility Principle (SRP)**:
- **Middlewares**: Handle cross-cutting concerns (authentication, body parsing, input validation).
- **Controllers**: Protocol handlers that read HTTP request params, call services, and return HTTP status codes.
- **Services**: Contain domain business logic and password hashing.
- **Models**: Database abstraction layer executing SQL queries.
This structure enables independent unit testing of services without needing HTTP request mocks or direct database servers.

### Q2: Why use a Connection Pool (`mysql2/promise`) instead of standard `mysql.createConnection()`?
**Answer**: Creating a new TCP connection to MySQL per HTTP request takes ~50ms per connection and quickly exhausts MySQL's `max_connections` threshold under concurrent traffic. A Connection Pool keeps a pool of open sockets alive (e.g. 10 connections) and reuses them instantly (~1ms), scaling gracefully up to thousands of requests per second.

### Q3: Why use both Access Tokens and Refresh Tokens?
**Answer**: Stateless JWT access tokens cannot be revoked by the server before their expiration time without maintaining a centralized memory cache (like Redis). By keeping access tokens short-lived (15 mins) and using database-persisted refresh tokens (7 days), we get the performance of stateless API verification while keeping the security ability to revoke access on logout.

### Q4: How are passwords secured in this application?
**Answer**: Passwords are never stored in plain text. We use `bcryptjs` with a cost factor (salt rounds) of 10. Bcrypt automatically incorporates a salt to prevent rainbow table dictionary attacks and utilizes an intentionally slow key derivation algorithm to resist hardware brute-force attacks.
