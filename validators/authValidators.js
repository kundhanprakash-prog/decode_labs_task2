/**
 * @file validators/authValidators.js
 * @description express-validator rules for authentication routes.
 * Validates registration and login request bodies.
 */

const { body, validationResult } = require('express-validator');

/* ─────────────────────────────────────────
   Middleware: handle validation results
   Runs after all validation chains. Returns 400 if any error exists.
───────────────────────────────────────── */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }
  next();
};

/* ─────────────────────────────────────────
   registerValidation
   Rules applied to POST /api/auth/register
───────────────────────────────────────── */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters')
    .escape(),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number'),

  body('role')
    .optional()
    .isIn(['user', 'admin']).withMessage("Role must be 'user' or 'admin'"),

  handleValidationErrors,
];

/* ─────────────────────────────────────────
   loginValidation
   Rules applied to POST /api/auth/login
───────────────────────────────────────── */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),

  handleValidationErrors,
];

module.exports = { registerValidation, loginValidation };
