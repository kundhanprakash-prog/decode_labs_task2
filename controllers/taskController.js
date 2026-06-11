/**
 * @file controllers/taskController.js
 * @description HTTP handlers for Task CRUD routes.
 * Thin controller — all business logic lives in taskService.
 */

const taskService = require('../services/taskService');
const { sendSuccess } = require('../utils/ApiResponse');

/* ─────────────────────────────────────────
   @desc    Get all tasks (paginated, filtered, searched)
   @route   GET /api/tasks
   @access  Private
───────────────────────────────────────── */
const getAllTasks = async (req, res, next) => {
  try {
    const { tasks, meta } = await taskService.getAllTasks(req.user._id, req.query);
    return sendSuccess(res, 200, 'Tasks retrieved successfully.', tasks, meta);
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Get a single task by ID
   @route   GET /api/tasks/:id
   @access  Private
───────────────────────────────────────── */
const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Task retrieved successfully.', task);
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Create a new task
   @route   POST /api/tasks
   @access  Private
───────────────────────────────────────── */
const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.user._id, req.body);
    return sendSuccess(res, 201, 'Task created successfully.', task);
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Update a task by ID
   @route   PUT /api/tasks/:id
   @access  Private (own task) | Admin (any task)
───────────────────────────────────────── */
const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(
      req.params.id,
      req.user._id,
      req.body,
      req.user.role
    );
    return sendSuccess(res, 200, 'Task updated successfully.', task);
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Soft-delete a task by ID
   @route   DELETE /api/tasks/:id
   @access  Private (own task) | Admin (any task)
───────────────────────────────────────── */
const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user._id, req.user.role);
    return sendSuccess(res, 200, 'Task deleted successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
