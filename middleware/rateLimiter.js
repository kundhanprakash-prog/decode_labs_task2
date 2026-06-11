/**
 * @file middleware/rateLimiter.js
 * @description Rate limiting middleware using express-rate-limit.
 * Different limiters are applied to auth routes vs general API routes
 * to prevent brute-force attacks and DDoS.
 */

const rateLimit = require('express-rate-limit');

/* ─────────────────────────────────────────
   General API Rate Limiter
   100 requests per 15 minutes per IP
───────────────────────────────────────── */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
  handler: (req, res, _next, options) => {
    res.status(options.statusCode).json(options.message);
  },
});

/* ─────────────────────────────────────────
   Auth Route Rate Limiter (stricter)
   10 requests per 15 minutes per IP
   Protects /api/auth/register and /api/auth/login
───────────────────────────────────────── */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  handler: (req, res, _next, options) => {
    res.status(options.statusCode).json(options.message);
  },
});

module.exports = { apiLimiter, authLimiter };
