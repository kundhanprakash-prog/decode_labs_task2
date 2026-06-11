# Smart Task Management API

> A production-ready RESTful API built with **Node.js**, **Express.js**, **MongoDB Atlas**, and **JWT Authentication**.
> Follows professional MVC architecture with validation, security hardening, Swagger docs, and full test coverage.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Quick Start](#quick-start)
4. [Environment Variables](#environment-variables)
5. [API Endpoints](#api-endpoints)
6. [Request & Response Examples](#request--response-examples)
7. [Security Features](#security-features)
8. [Bonus Features](#bonus-features)
9. [Running Tests](#running-tests)
10. [Deployment](#deployment)
11. [Architecture Decisions](#architecture-decisions)
12. [HTTP Status Codes](#http-status-codes)

---

## Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Runtime      | Node.js ≥ 18                      |
| Framework    | Express.js                        |
| Database     | MongoDB Atlas + Mongoose          |
| Auth         | JWT (jsonwebtoken) + bcryptjs     |
| Validation   | express-validator                 |
| Security     | Helmet.js, CORS, Rate Limiting    |
| Docs         | Swagger UI (OpenAPI 3.0)          |
| Testing      | Jest + Supertest + MongoDB Memory |

---

## Project Structure

```
project/
│
├── config/
│   ├── db.js                  ← MongoDB connection
│   └── swagger.js             ← OpenAPI 3.0 config
│
├── controllers/
│   ├── authController.js      ← Auth request handlers
│   └── taskController.js      ← Task request handlers
│
├── middleware/
│   ├── auth.js                ← JWT verify + Role check
│   ├── errorHandler.js        ← Global error handler
│   └── rateLimiter.js         ← Rate limiting rules
│
├── models/
│   ├── User.js                ← User schema (bcrypt + JWT)
│   └── Task.js                ← Task schema (soft delete + logs)
│
├── routes/
│   ├── authRoutes.js          ← Auth endpoints
│   └── taskRoutes.js          ← Task endpoints
│
├── services/
│   ├── authService.js         ← Auth business logic
│   └── taskService.js         ← Task business logic
│
├── validators/
│   ├── authValidators.js      ← Auth input rules
│   └── taskValidators.js      ← Task input rules
│
├── utils/
│   └── ApiResponse.js         ← Response helpers
│
├── docs/
│   └── postman_collection.json ← Import into Postman
│
├── tests/
│   ├── auth.test.js           ← Auth integration tests
│   └── task.test.js           ← Task integration tests
│
├── app.js                     ← Express app setup
├── server.js                  ← Server entry point
├── .env                       ← Environment variables
└── .gitignore
```

---

## Quick Start

### Step 1 — Install dependencies

```bash
npm install
```

### Step 2 — Set up environment variables

```bash
# Create your .env file and fill in the values (see next section)
```

### Step 3 — Start the server

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

### Step 4 — Open in browser

```
http://localhost:5000/health      ← Health check
http://localhost:5000/api-docs    ← Swagger UI (interactive docs)
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/smart-task-manager
JWT_SECRET=your_strong_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

> **Important:** Never commit `.env` to GitHub. It is already listed in `.gitignore`.

---

## API Endpoints

### Authentication

| Method | Endpoint             | Access  | What it does            |
|--------|----------------------|---------|-------------------------|
| POST   | /api/auth/register   | Public  | Create a new account    |
| POST   | /api/auth/login      | Public  | Login and get JWT token |
| GET    | /api/auth/profile    | Private | Get your profile        |

### Tasks

| Method | Endpoint           | Access  | What it does                  |
|--------|--------------------|---------|-------------------------------|
| GET    | /api/tasks         | Private | List all tasks (with filters) |
| POST   | /api/tasks         | Private | Create a new task             |
| GET    | /api/tasks/:id     | Private | Get one task by ID            |
| PUT    | /api/tasks/:id     | Private | Update a task                 |
| DELETE | /api/tasks/:id     | Private | Soft-delete a task            |

### Utility

| Method | Endpoint   | Access | What it does          |
|--------|------------|--------|-----------------------|
| GET    | /health    | Public | Server health check   |
| GET    | /api-docs  | Public | Swagger documentation |

> **Private** routes require: `Authorization: Bearer <your_token>`

---

## Request & Response Examples

### Register a New User

**Request:**
```http
POST /api/auth/register
Content-Type: application/json
```
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Secret123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "_id": "664abc...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

---

### Login

**Request:**
```http
POST /api/auth/login
Content-Type: application/json
```
```json
{
  "email": "john@example.com",
  "password": "Secret123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": { ... }
  }
}
```

---

### Create a Task

**Request:**
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json
```
```json
{
  "title": "Build REST API",
  "description": "Production-ready Express API",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2025-12-31T23:59:59.000Z",
  "tags": ["backend", "nodejs"]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {
    "_id": "664xyz...",
    "title": "Build REST API",
    "priority": "high",
    "status": "in_progress",
    "isOverdue": false,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

### Get Tasks with Filters

```http
GET /api/tasks?page=1&limit=10&priority=high&status=in_progress&sortBy=dueDate&order=asc&search=API
Authorization: Bearer <token>
```

**Available query parameters:**

| Parameter | Type    | Example       | Description                          |
|-----------|---------|---------------|--------------------------------------|
| page      | number  | 1             | Page number                          |
| limit     | number  | 10            | Tasks per page (max 100)             |
| status    | string  | in_progress   | todo / in_progress / review / done   |
| priority  | string  | high          | low / medium / high / urgent         |
| search    | string  | API           | Search in title and description      |
| sortBy    | string  | dueDate       | Field to sort by                     |
| order     | string  | asc           | asc or desc                          |

---

## Security Features

| Feature          | How it works                                    |
|------------------|-------------------------------------------------|
| Password Hashing | bcryptjs — 12 salt rounds                       |
| JWT Auth         | 7-day token expiry, verified on every request   |
| Rate Limiting    | Auth routes: 10 req/15min, API: 100 req/15min   |
| Security Headers | Helmet.js — CSP, HSTS, X-Frame-Options          |
| CORS             | Configurable; restricted in production          |
| Input Validation | express-validator — sanitize + type-check       |
| Payload Size     | Max 10kb to prevent DoS attacks                 |
| Soft Delete      | Tasks set `isDeleted=true`, never erased        |

---

## Bonus Features

- **Pagination** — page + limit with total / totalPages / hasNextPage in response
- **Filtering** — filter tasks by status, priority, or dueDate
- **Full-text Search** — MongoDB text index on title and description
- **Sorting** — sort by any field in ascending or descending order
- **Soft Delete** — recoverable deletes with deletedAt timestamp
- **Activity Logs** — every create / update / delete recorded inside the task document
- **Role-based Access** — user role and admin role with different permissions
- **isOverdue Virtual** — automatically computed field on every task response
- **Swagger UI** — test all endpoints live at /api-docs

---

## Running Tests

Tests use **Jest + Supertest + mongodb-memory-server**.
No MongoDB connection needed — runs fully in-memory.

```bash
npm test
```

**What is tested:**

- Register, login, profile endpoints
- All task CRUD operations
- Validation error responses
- Auth protection (missing token, expired token, invalid token)
- Pagination and filtering
- Soft delete — task disappears from normal queries after deletion

---

## Deployment

### Deploy to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repository
4. Set the following:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `NODE_ENV` = production
6. Click Deploy

---

### Deploy to Railway

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repository
4. Go to the **Variables** tab and add your env vars
5. Railway detects `npm start` automatically and deploys

---

### MongoDB Atlas Setup (Free)

1. Sign up at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free **M0 cluster**
3. Add a **database user** (save the username and password)
4. Go to **Network Access** → Add IP `0.0.0.0/0` (allow all)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` with your DB user password
7. Paste the full URI into `MONGO_URI` in your `.env`

---

## Architecture Decisions

| Decision           | Why                                                         |
|--------------------|-------------------------------------------------------------|
| Service Layer      | Controllers stay thin; business logic is reusable & testable |
| Soft Delete        | Data is never lost; supports recovery and audit             |
| Activity Log       | Embedded in task document — fast reads, no extra joins      |
| Pre-save Hooks     | Password hashing and query filtering handled automatically  |
| createError()      | One consistent error shape across all services             |

---

## HTTP Status Codes

| Code | Meaning               | When it is returned                    |
|------|-----------------------|----------------------------------------|
| 200  | OK                    | Successful GET or PUT                  |
| 201  | Created               | Successful POST                        |
| 400  | Bad Request           | Validation error or duplicate email    |
| 401  | Unauthorized          | Missing, invalid, or expired token     |
| 403  | Forbidden             | User role not allowed for this action  |
| 404  | Not Found             | Resource does not exist                |
| 429  | Too Many Requests     | Rate limit exceeded                    |
| 500  | Internal Server Error | Unexpected server-side failure         |

---

> Built with Node.js · Express.js · MongoDB · JWT · Swagger