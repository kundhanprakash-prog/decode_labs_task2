/**
 * @file routes/authRoutes.js
 * @description Express Router for all authentication endpoints.
 *
 * Public:
 *   POST /api/auth/register
 *   POST /api/auth/login
 *
 * Private (requires JWT):
 *   GET  /api/auth/profile
 */

const express = require('express');
const router  = express.Router();

const { register, login, getProfile } = require('../controllers/authController');
const { protect }                      = require('../middleware/auth');
const { authLimiter }                  = require('../middleware/rateLimiter');
const { registerValidation, loginValidation } = require('../validators/authValidators');

// ── Public Routes ──────────────────────────────────────────────
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         description: Validation error or duplicate email
 */
router.post('/register', authLimiter, registerValidation, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login and receive a JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login successful, returns token
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', authLimiter, loginValidation, login);

// ── Protected Routes ───────────────────────────────────────────
/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Get current user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile data
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', protect, getProfile);

module.exports = router;
