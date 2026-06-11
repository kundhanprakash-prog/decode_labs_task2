/**
 * @file models/Task.js
 * @description Mongoose Task model with full CRUD-ready schema.
 * Supports soft delete, activity logs, pagination-friendly fields,
 * priority/status enums, and references to the owning user.
 */

const mongoose = require('mongoose');

/* ─────────────────────────────────────────
   SUB-SCHEMA: Activity Log entry
   Records every change made to a task for audit purposes.
───────────────────────────────────────── */
const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      // e.g. "created", "updated", "status_changed", "deleted"
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    changes: {
      type: Map,
      of: String, // key → previous value
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false } // No separate _id for sub-documents
);

/* ─────────────────────────────────────────
   MAIN SCHEMA: Task
───────────────────────────────────────── */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be low, medium, high, or urgent',
      },
      default: 'medium',
    },
    status: {
      type: String,
      enum: {
        values: ['todo', 'in_progress', 'review', 'done'],
        message: 'Status must be todo, in_progress, review, or done',
      },
      default: 'todo',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user'],
      index: true, // Speed up user-based queries
    },
    // ── Soft Delete ──────────────────────────────
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    // ── Activity Log ─────────────────────────────
    activityLog: {
      type: [activityLogSchema],
      default: [],
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

/* ─────────────────────────────────────────
   INDEXES for performance
───────────────────────────────────────── */
taskSchema.index({ userId: 1, isDeleted: 1 });
taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ title: 'text', description: 'text' }); // Full-text search

/* ─────────────────────────────────────────
   QUERY MIDDLEWARE: Automatically filter soft-deleted tasks
   Applied to all find-type queries unless explicitly overridden.
───────────────────────────────────────── */
taskSchema.pre(/^find/, function (next) {
  // Only auto-filter if caller hasn't explicitly set isDeleted
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

/* ─────────────────────────────────────────
   INSTANCE METHOD: Soft-delete a task
───────────────────────────────────────── */
taskSchema.methods.softDelete = async function (userId) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.activityLog.push({
    action: 'deleted',
    performedBy: userId,
    changes: new Map(),
  });
  return this.save();
};

/* ─────────────────────────────────────────
   VIRTUAL: isOverdue – computed property
───────────────────────────────────────── */
taskSchema.virtual('isOverdue').get(function () {
  if (!this.dueDate) return false;
  return this.dueDate < new Date() && this.status !== 'done';
});

taskSchema.set('toJSON', { virtuals: true });
taskSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Task', taskSchema);
