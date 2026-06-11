/**
 * @file controllers/authController.js
 * @description HTTP handlers for authentication routes.
 * Delegates all logic to authService — controllers are intentionally thin.
 */

const authService = require('../services/authService');
const { sendSuccess } = require('../utils/ApiResponse');

/* ─────────────────────────────────────────
   @desc    Register a new user
   @route   POST /api/auth/register
   @access  Public
───────────────────────────────────────── */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const { user, token } = await authService.registerUser({ name, email, password, role });

    return sendSuccess(res, 201, 'Account created successfully.', { user, token });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Login user & receive JWT
   @route   POST /api/auth/login
   @access  Public
───────────────────────────────────────── */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUser({ email, password });

    return sendSuccess(res, 200, 'Login successful.', { user, token });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   @desc    Get current authenticated user's profile
   @route   GET /api/auth/profile
   @access  Private (requires JWT)
───────────────────────────────────────── */
const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user._id);
    return sendSuccess(res, 200, 'Profile retrieved successfully.', { user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile };
