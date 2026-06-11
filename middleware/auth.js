/**
 * @file middleware/auth.js
 * @description JWT Authentication & Role-based Authorization middleware.
 *
 * Usage:
 *   router.get('/profile', protect, getProfile);
 *   router.delete('/users/:id', protect, authorize('admin'), deleteUser);
 */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/* ─────────────────────────────────────────
   protect
   Verifies the JWT and attaches the user to req.user.
   Expects: Authorization: Bearer <token>
───────────────────────────────────────── */
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Extract token from Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // 2. Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Fetch user from DB (ensures token isn't stale after deletion/ban)
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'This account has been deactivated.',
      });
    }

    // 4. Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    // Handle specific JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token has expired. Please log in again.' });
    }
    next(error);
  }
};

/* ─────────────────────────────────────────
   authorize(...roles)
   Role-based access control middleware factory.
   Must be used AFTER `protect`.
   Example: authorize('admin') or authorize('admin', 'manager')
───────────────────────────────────────── */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
