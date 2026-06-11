/**
 * @file services/authService.js
 * @description Business logic for authentication operations.
 * Keeps controllers thin by centralising DB operations here.
 */

const User = require('../models/User');
const { createError } = require('../utils/ApiResponse');

/* ─────────────────────────────────────────
   registerUser
   Creates a new user account.
   Throws if the email is already registered.
───────────────────────────────────────── */
const registerUser = async ({ name, email, password, role }) => {
  // Check for existing user
  const existing = await User.findOne({ email });
  if (existing) {
    throw createError(400, 'An account with this email already exists.');
  }

  // Create user (password hashed via pre-save hook in model)
  const user = await User.create({ name, email, password, role });

  // Generate JWT token
  const token = user.generateToken();

  return { user, token };
};

/* ─────────────────────────────────────────
   loginUser
   Validates credentials and returns a token.
───────────────────────────────────────── */
const loginUser = async ({ email, password }) => {
  // Fetch user with password field (normally excluded)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    throw createError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw createError(401, 'This account has been deactivated. Contact support.');
  }

  // Update last login timestamp
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = user.generateToken();

  // Remove password from the returned object
  user.password = undefined;

  return { user, token };
};

/* ─────────────────────────────────────────
   getProfile
   Retrieves current user's profile data.
───────────────────────────────────────── */
const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw createError(404, 'User not found.');
  return user;
};

module.exports = { registerUser, loginUser, getProfile };
