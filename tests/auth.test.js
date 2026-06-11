/**
 * @file tests/auth.test.js
 * @description Integration tests for Authentication API endpoints.
 * Uses supertest to make HTTP requests and mongodb-memory-server
 * for an isolated in-memory database — no real DB needed.
 */

const request          = require('supertest');
const mongoose         = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app              = require('../app');
const User             = require('../models/User');

let mongoServer;

/* ─────────────────────────────────────────
   SETUP / TEARDOWN
───────────────────────────────────────── */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean up between tests
  await User.deleteMany({});
});

/* ─────────────────────────────────────────
   TEST DATA
───────────────────────────────────────── */
const validUser = {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'Secret123',
};

/* ─────────────────────────────────────────
   POST /api/auth/register
───────────────────────────────────────── */
describe('POST /api/auth/register', () => {
  it('should register a new user and return 201 with token', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.user.email).toBe(validUser.email);
    // Password must never be returned
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('should return 400 if email already registered', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 for missing required fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x@y.com' });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('should return 400 for weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, password: 'abc' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 400 for invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'not-an-email' });

    expect(res.statusCode).toBe(400);
  });
});

/* ─────────────────────────────────────────
   POST /api/auth/login
───────────────────────────────────────── */
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    // Seed a registered user before each login test
    await request(app).post('/api/auth/register').send(validUser);
  });

  it('should login with correct credentials and return token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: validUser.password,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty('token');
  });

  it('should return 401 for wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: 'WrongPass123',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 for non-existent email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'ghost@example.com',
      password: 'Secret123',
    });

    expect(res.statusCode).toBe(401);
  });
});

/* ─────────────────────────────────────────
   GET /api/auth/profile
───────────────────────────────────────── */
describe('GET /api/auth/profile', () => {
  let token;

  beforeEach(async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);
    token = res.body.data.token;
  });

  it('should return profile for authenticated user', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe(validUser.email);
  });

  it('should return 401 without token', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.statusCode).toBe(401);
  });

  it('should return 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.statusCode).toBe(401);
  });
});
