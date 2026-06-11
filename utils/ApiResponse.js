/**
 * @file utils/ApiResponse.js
 * @description Utility helpers for consistent API responses and error creation.
 */

/* ─────────────────────────────────────────
   sendSuccess
   Sends a standardized success response.

   @param {object}  res        - Express response object
   @param {number}  statusCode - HTTP status code (default: 200)
   @param {string}  message    - Human-readable message
   @param {*}       data       - Response payload
   @param {object}  meta       - Optional pagination metadata
───────────────────────────────────────── */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  const response = { success: true, message };
  if (data !== null)  response.data = data;
  if (meta !== null)  response.meta = meta;
  return res.status(statusCode).json(response);
};

/* ─────────────────────────────────────────
   createError
   Creates an Error object with a custom status code.
   Use with next(createError(404, 'Not found')) in controllers.
───────────────────────────────────────── */
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/* ─────────────────────────────────────────
   buildPaginationMeta
   Generates pagination metadata for list responses.
───────────────────────────────────────── */
const buildPaginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page < Math.ceil(total / limit),
  hasPrevPage: page > 1,
});

module.exports = { sendSuccess, createError, buildPaginationMeta };
