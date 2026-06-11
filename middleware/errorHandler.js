/**
 * @file middleware/errorHandler.js
 * @description Centralized error handling middleware.
 * Catches all errors forwarded via next(error) and returns
 * a consistent JSON error response with correct HTTP status codes.
 */

/* ─────────────────────────────────────────
   notFound
   Handles 404 for any unmatched route.
   Place BEFORE errorHandler in app.js.
───────────────────────────────────────── */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/* ─────────────────────────────────────────
   errorHandler
   Global error handler. Must have 4 parameters for Express
   to recognise it as an error-handling middleware.
───────────────────────────────────────── */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message    = err.message    || 'Internal Server Error';

  // ── Mongoose Bad ObjectId ──────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message    = `Invalid ${err.path}: ${err.value}`;
  }

  // ── Mongoose Duplicate Key ─────────────────
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message    = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
  }

  // ── Mongoose Validation Error ──────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message    = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // ── JWT Errors ─────────────────────────────
  if (err.name === 'JsonWebTokenError')  { statusCode = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError')  { statusCode = 401; message = 'Token expired.'; }

  // Avoid leaking stack trace in production
  const stack = process.env.NODE_ENV === 'development' ? err.stack : undefined;

  res.status(statusCode).json({
    success: false,
    message,
    ...(stack && { stack }),
  });
};

module.exports = { notFound, errorHandler };
