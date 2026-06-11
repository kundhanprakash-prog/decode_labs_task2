/**
 * @file config/db.js
 * @description MongoDB connection configuration using Mongoose.
 * Handles connection retries, error logging, and graceful shutdown.
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas (or local) using the MONGO_URI environment variable.
 * Uses Mongoose's built-in connection pooling and event system.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 8.x no longer needs deprecated option flags
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Graceful shutdown on SIGINT (Ctrl+C)
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔌 MongoDB connection closed due to app termination');
      process.exit(0);
    });
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit with failure
  }
};

module.exports = connectDB;
