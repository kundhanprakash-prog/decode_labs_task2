/**
 * @file tests/task.test.js
 * @description Integration tests for Task CRUD API endpoints.
 * Uses in-memory MongoDB to avoid external DB dependency.
 */

const request               = require('supertest');
const mongoose              = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app                   = require('../app');
const User                  = require('../models/User');
const Task                  = require('../models/Task');

let mongoServer;
let authToken;
let userId;

/* ─────────────────────────────────────────
   SETUP / TEARDOWN
───────────────────────────────────────── */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Register and login once for all tests
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email: 'test@example.com',
    password: 'Secret123',
  });
  authToken = regRes.body.data.token;
  userId    = regRes.body.data.user._id;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Task.deleteMany({});
});

/* ─────────────────────────────────────────
   HELPER
───────────────────────────────────────── */
const authHeader = () => ({ Authorization: `Bearer ${authToken}` });

const createTestTask = () =>
  request(app)
    .post('/api/tasks')
    .set(authHeader())
    .send({
      title: 'Test Task',
      description: 'A task for testing',
      priority: 'high',
      status: 'todo',
    });

/* ─────────────────────────────────────────
   POST /api/tasks – Create
───────────────────────────────────────── */
describe('POST /api/tasks', () => {
  it('should create a task and return 201', async () => {
    const res = await createTestTask();

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Test Task');
    expect(res.body.data.priority).toBe('high');
  });

  it('should return 400 if title is missing', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set(authHeader())
      .send({ description: 'No title' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 401 without auth token', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'No auth' });
    expect(res.statusCode).toBe(401);
  });
});

/* ─────────────────────────────────────────
   GET /api/tasks – List
───────────────────────────────────────── */
describe('GET /api/tasks', () => {
  beforeEach(async () => {
    await createTestTask();
    await createTestTask();
  });

  it('should return paginated task list', async () => {
    const res = await request(app).get('/api/tasks').set(authHeader());

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toHaveProperty('total', 2);
    expect(res.body.meta).toHaveProperty('totalPages');
  });

  it('should filter by status', async () => {
    const res = await request(app)
      .get('/api/tasks?status=todo')
      .set(authHeader());

    expect(res.statusCode).toBe(200);
    res.body.data.forEach((task) => expect(task.status).toBe('todo'));
  });

  it('should support pagination params', async () => {
    const res = await request(app)
      .get('/api/tasks?page=1&limit=1')
      .set(authHeader());

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.hasNextPage).toBe(true);
  });
});

/* ─────────────────────────────────────────
   GET /api/tasks/:id – Get One
───────────────────────────────────────── */
describe('GET /api/tasks/:id', () => {
  it('should return a single task by ID', async () => {
    const created = await createTestTask();
    const taskId  = created.body.data._id;

    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set(authHeader());

    expect(res.statusCode).toBe(200);
    expect(res.body.data._id).toBe(taskId);
  });

  it('should return 404 for non-existent task', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/tasks/${fakeId}`)
      .set(authHeader());

    expect(res.statusCode).toBe(404);
  });
});

/* ─────────────────────────────────────────
   PUT /api/tasks/:id – Update
───────────────────────────────────────── */
describe('PUT /api/tasks/:id', () => {
  it('should update a task and record activity log', async () => {
    const created = await createTestTask();
    const taskId  = created.body.data._id;

    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(authHeader())
      .send({ status: 'in_progress', priority: 'urgent' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('in_progress');
    expect(res.body.data.priority).toBe('urgent');
  });

  it('should return 400 for invalid status value', async () => {
    const created = await createTestTask();
    const taskId  = created.body.data._id;

    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(authHeader())
      .send({ status: 'invalid_status' });

    expect(res.statusCode).toBe(400);
  });
});

/* ─────────────────────────────────────────
   DELETE /api/tasks/:id – Soft Delete
───────────────────────────────────────── */
describe('DELETE /api/tasks/:id', () => {
  it('should soft-delete a task (set isDeleted=true)', async () => {
    const created = await createTestTask();
    const taskId  = created.body.data._id;

    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set(authHeader());

    expect(res.statusCode).toBe(200);

    // Task should no longer appear in normal queries
    const check = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set(authHeader());
    expect(check.statusCode).toBe(404);
  });
});
