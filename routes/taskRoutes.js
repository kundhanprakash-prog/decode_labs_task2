/**
 * @file routes/taskRoutes.js
 * @description Express Router for Task CRUD endpoints.
 * All routes are protected — require a valid JWT.
 *
 * GET    /api/tasks          – List tasks (paginated, filtered, searched)
 * POST   /api/tasks          – Create a task
 * GET    /api/tasks/:id      – Get one task
 * PUT    /api/tasks/:id      – Update a task
 * DELETE /api/tasks/:id      – Soft-delete a task
 */

const express = require('express');
const router  = express.Router();

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const { protect, authorize } = require('../middleware/auth');
const { apiLimiter }         = require('../middleware/rateLimiter');
const {
  createTaskValidation,
  updateTaskValidation,
  taskQueryValidation,
} = require('../validators/taskValidators');

// Apply JWT protection + rate limiter to ALL task routes
router.use(protect, apiLimiter);

// ── Collection Routes ──────────────────────────────────────────
/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks for the authenticated user
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [todo, in_progress, review, done] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high, urgent] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, default: createdAt }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: Paginated list of tasks
 */
router.route('/')
  .get(taskQueryValidation, getAllTasks)
  .post(createTaskValidation, createTask);

// ── Document Routes ────────────────────────────────────────────
/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *   put:
 *     summary: Update a task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Soft-delete a task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.route('/:id')
  .get(getTaskById)
  .put(updateTaskValidation, updateTask)
  .delete(deleteTask);

module.exports = router;
