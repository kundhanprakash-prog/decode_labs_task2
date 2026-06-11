/**
 * @file services/taskService.js
 * @description Business logic for Task CRUD, search, filtering, pagination, and sorting.
 * All DB interactions are centralised here to keep controllers thin.
 */

const Task = require('../models/Task');
const { createError, buildPaginationMeta } = require('../utils/ApiResponse');

/* ─────────────────────────────────────────
   PRIORITY SORT ORDER for custom sorting
───────────────────────────────────────── */
const PRIORITY_ORDER = { urgent: 4, high: 3, medium: 2, low: 1 };

/* ─────────────────────────────────────────
   getAllTasks
   Supports: pagination, filtering, search, sorting
───────────────────────────────────────── */
const getAllTasks = async (userId, queryParams) => {
  const {
    page    = 1,
    limit   = 10,
    status,
    priority,
    search,
    sortBy  = 'createdAt',
    order   = 'desc',
    dueDate,
  } = queryParams;

  // ── Build filter query ───────────────────
  const filter = { userId };

  if (status)   filter.status   = status;
  if (priority) filter.priority = priority;

  // Full-text search on title + description
  if (search) {
    filter.$text = { $search: search };
  }

  // Filter by due date (tasks due on or before this date)
  if (dueDate) {
    filter.dueDate = { $lte: new Date(dueDate) };
  }

  // ── Sort ─────────────────────────────────
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortQuery = { [sortBy]: sortOrder };

  // ── Execute query with pagination ─────────
  const skip  = (page - 1) * limit;
  const total = await Task.countDocuments(filter);
  const tasks = await Task.find(filter)
    .sort(sortQuery)
    .skip(skip)
    .limit(limit)
    .populate('userId', 'name email');

  return {
    tasks,
    meta: buildPaginationMeta(total, page, limit),
  };
};

/* ─────────────────────────────────────────
   getTaskById
───────────────────────────────────────── */
const getTaskById = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, userId }).populate('userId', 'name email');
  if (!task) throw createError(404, 'Task not found.');
  return task;
};

/* ─────────────────────────────────────────
   createTask
───────────────────────────────────────── */
const createTask = async (userId, taskData) => {
  const task = await Task.create({
    ...taskData,
    userId,
    activityLog: [{ action: 'created', performedBy: userId, changes: new Map() }],
  });
  return task;
};

/* ─────────────────────────────────────────
   updateTask
   Tracks changes in activityLog for audit.
───────────────────────────────────────── */
const updateTask = async (taskId, userId, updates, userRole) => {
  // Admins can update any task; regular users only their own
  const filter = userRole === 'admin' ? { _id: taskId } : { _id: taskId, userId };
  const task = await Task.findOne(filter);

  if (!task) throw createError(404, 'Task not found or access denied.');

  // ── Build activity log entry ─────────────
  const changes = new Map();
  const allowedFields = ['title', 'description', 'priority', 'status', 'dueDate', 'tags'];

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined && String(task[field]) !== String(updates[field])) {
      changes.set(field, String(task[field])); // Store previous value
      task[field] = updates[field];
    }
  });

  task.activityLog.push({
    action: 'updated',
    performedBy: userId,
    changes,
  });

  await task.save();
  return task;
};

/* ─────────────────────────────────────────
   deleteTask (Soft Delete)
   Sets isDeleted=true rather than removing the document.
───────────────────────────────────────── */
const deleteTask = async (taskId, userId, userRole) => {
  const filter = userRole === 'admin' ? { _id: taskId } : { _id: taskId, userId };
  const task = await Task.findOne(filter);

  if (!task) throw createError(404, 'Task not found or access denied.');

  await task.softDelete(userId);
  return task;
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
