# 🚀 Smart Task Management API

A **production-ready RESTful API** built with Node.js, Express.js, MongoDB Atlas, and JWT Authentication. Follows professional MVC architecture with comprehensive validation, security hardening, Swagger documentation, and full test coverage.

---

## 📁 Folder Structure

```
Task 2/
│
├── config/
│   ├── db.js              # MongoDB connection with retry & shutdown handling
│   └── swagger.js         # OpenAPI 3.0 specification config
│
├── controllers/
│   ├── authController.js  # Auth HTTP handlers (thin, delegates to service)
│   └── taskController.js  # Task HTTP handlers (thin, delegates to service)
│
├── middleware/
│   ├── auth.js            # JWT protect + RBAC authorize middleware
│   ├── errorHandler.js    # Global error handler + 404 notFound
│   └── rateLimiter.js     # API & auth-specific rate limiters
│
├── models/
│   ├── User.js            # Mongoose User schema (bcrypt, JWT methods)
│   └── Task.js            # Mongoose Task schema (soft delete, activity log)
│
├── routes/
│   ├── authRoutes.js      # Auth route definitions with Swagger annotations
│   └── taskRoutes.js      # Task route definitions with Swagger annotations
│
├── services/
│   ├── authService.js     # Auth business logic (register, login, profile)
│   └── taskService.js     # Task business logic (CRUD, search, pagination)
│
├── validators/
│   ├── authValidators.js  # express-validator chains for auth routes
│   └── taskValidators.js  # express-validator chains for task routes
│
├── utils/
│   └── ApiResponse.js     # sendSuccess, createError, buildPaginationMeta helpers
│
├── docs/
│   └── postman_collection.json  # Ready-to-import Postman collection
│
├── tests/
│   ├── auth.test.js       # Auth integration tests (supertest + in-memory DB)
│   └── task.test.js       # Task integration tests (supertest + in-memory DB)
│
├── app.js                 # Express app factory (middleware + routes)
├── server.js              # HTTP server entry point (DB connect + listen)
├── .env                   # Environment variables (see setup below)
├── .gitignore
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/smart-task-manager
JWT_SECRET=your_extremely_secure_random_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

> ⚠️ **Never commit `.env` to version control.**

---

## 🛠️ Installation & Setup

### 1. Prerequisites
- Node.js ≥ 18.0.0
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
# Copy and edit the env file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 4. Start development server
```bash
npm run dev        # Uses nodemon (auto-restart on changes)
```

### 5. Start production server
```bash
npm start
```

### 6. Run tests
```bash
npm test           # Runs Jest with in-memory MongoDB
```

---

## 📡 API Endpoints

### 🔐 Authentication

| Method | Endpoint               | Access  | Description              |
|--------|------------------------|---------|--------------------------|
| POST   | `/api/auth/register`   | Public  | Create new user account  |
| POST   | `/api/auth/login`      | Public  | Login and get JWT token  |
| GET    | `/api/auth/profile`    | Private | Get current user profile |

### ✅ Tasks

| Method | Endpoint               | Access  | Description                   |
|--------|------------------------|---------|-------------------------------|
| GET    | `/api/tasks`           | Private | List tasks (paginated)        |
| POST   | `/api/tasks`           | Private | Create a new task             |
| GET    | `/api/tasks/:id`       | Private | Get a single task             |
| PUT    | `/api/tasks/:id`       | Private | Update a task                 |
| DELETE | `/api/tasks/:id`       | Private | Soft-delete a task            |

### 🔧 Utility

| Method | Endpoint    | Access | Description       |
|--------|-------------|--------|-------------------|
| GET    | `/health`   | Public | Health check      |
| GET    | `/api-docs` | Public | Swagger UI docs   |

---

## 📝 Request / Response Examples

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Secret123"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": { "_id": "...", "name": "John Doe", "email": "john@example.com", "role": "user" },
    "token": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Build REST API",
  "description": "Production-ready Express API",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2025-12-31T23:59:59.000Z",
  "tags": ["backend", "nodejs"]
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {
    "_id": "...",
    "title": "Build REST API",
    "priority": "high",
    "status": "in_progress",
    "isOverdue": false,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### Get Tasks with Filters
```http
GET /api/tasks?page=1&limit=10&priority=high&status=in_progress&sortBy=dueDate&order=asc&search=API
Authorization: Bearer <token>
```

---

## 🔒 Security Features

| Feature          | Implementation                              |
|------------------|---------------------------------------------|
| Password Hashing | bcryptjs with salt rounds = 12              |
| JWT Auth         | jsonwebtoken, 7-day expiry                  |
| Rate Limiting    | Auth: 10 req/15min, API: 100 req/15min      |
| Security Headers | Helmet.js (CSP, HSTS, X-Frame-Options etc.) |
| CORS             | Restricted origins in production            |
| Input Validation | express-validator on all inputs             |
| Payload Limit    | 10kb max request body                       |
| Soft Delete      | Tasks never hard-deleted, `isDeleted=true`  |

---

## 🎯 Bonus Features

- ✅ **Pagination** — `page` + `limit` query params with metadata
- ✅ **Filtering** — by `status`, `priority`, `dueDate`
- ✅ **Full-text Search** — MongoDB text index on title + description
- ✅ **Sorting** — by any field, `asc` or `desc`
- ✅ **Soft Delete** — `isDeleted` flag, `deletedAt` timestamp
- ✅ **Activity Logs** — every create/update/delete tracked in embedded array
- ✅ **Role-based Access** — `user` and `admin` roles
- ✅ **Virtual Field** — `isOverdue` computed at query time
- ✅ **Swagger UI** — full interactive API docs at `/api-docs`

---

## 🧪 Testing

Tests use **Jest** + **Supertest** + **mongodb-memory-server** (no external DB needed).

```bash
npm test
```

Coverage includes:
- Register / login / profile endpoints
- All task CRUD operations
- Validation error cases
- Auth protection (missing/invalid tokens)
- Pagination and filtering
- Soft delete verification

---

## 🚀 Deployment Guide

### Deploy to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repository
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add environment variables:
   - `MONGO_URI` → your MongoDB Atlas URI
   - `JWT_SECRET` → a strong random secret
   - `NODE_ENV` → `production`
7. Click **Deploy**

### Deploy to Railway

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
3. Select your repository
4. Add environment variables in the **Variables** tab
5. Railway auto-detects `npm start` — click **Deploy**

### MongoDB Atlas Setup

1. Create free account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a new cluster (free M0 tier works)
3. Create a database user (username + password)
4. Whitelist your IP (or `0.0.0.0/0` for any IP in production)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` in the URI with your DB password
7. Paste into `MONGO_URI` in your `.env`

---

## 📚 API Documentation

Interactive Swagger UI available at:
```
http://localhost:5000/api-docs
```

Features:
- Try all endpoints directly in the browser
- Authorize with your JWT token (click the 🔒 icon)
- View all request/response schemas
- Token persists between page refreshes

---

## 🏗️ Architecture Decisions

| Decision          | Rationale                                        |
|-------------------|--------------------------------------------------|
| Service Layer     | Keeps controllers thin; logic is reusable & testable |
| Soft Delete       | Preserves data integrity and enables recovery    |
| Activity Log      | Embedded for performance; no extra collection    |
| Mongoose Middleware | Pre-save hooks for hashing & query filtering    |
| Error Util        | `createError()` unifies error shape across services |

---

## 📊 HTTP Status Code Reference

| Code | Meaning               | When Used                        |
|------|-----------------------|----------------------------------|
| 200  | OK                    | Successful GET, PUT              |
| 201  | Created               | Successful POST                  |
| 400  | Bad Request           | Validation errors, duplicates    |
| 401  | Unauthorized          | Missing/invalid/expired token    |
| 403  | Forbidden             | Insufficient role                |
| 404  | Not Found             | Resource doesn't exist           |
| 429  | Too Many Requests     | Rate limit exceeded              |
| 500  | Internal Server Error | Unhandled server-side errors     |
#   d e c o d e _ l a b s _ t a s k 2  
 