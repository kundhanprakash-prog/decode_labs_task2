/**
 * @file server.js
 * @description HTTP server entry point.
 * Connects to MongoDB, then starts the Express server.
 * Handles uncaught exceptions and unhandled promise rejections
 * to prevent the process from crashing silently.
 */

// Load environment variables FIRST before any other imports
require('dotenv').config();

const app       = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

/* ─────────────────────────────────────────
   Handle synchronous uncaught exceptions
   (e.g., ReferenceError, TypeError at startup)
───────────────────────────────────────── */
process.on('uncaughtException', (err) => {
  console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

/* ─────────────────────────────────────────
   Bootstrap: Connect DB → Start server
───────────────────────────────────────── */
const startServer = async () => {
  await connectDB(); // Exits process on failure

  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`📄 Swagger docs: http://localhost:${PORT}/api-docs`);
    console.log(`❤️  Health check: http://localhost:${PORT}/health\n`);
  });

  /* ─────────────────────────────────────────
     Handle asynchronous unhandled rejections
     (e.g., DB query failures not caught by try/catch)
  ───────────────────────────────────────── */
  process.on('unhandledRejection', (err) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    // Gracefully close the server before exiting
    server.close(() => process.exit(1));
  });
};

startServer();
