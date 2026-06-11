/**
 * @file app.js
 * @description Express application factory.
 * Configures all middleware, routes, and Swagger documentation.
 * Exported for use by server.js (production) and tests (testing).
 */

const express       = require('express');
const helmet        = require('helmet');
const cors          = require('cors');
const morgan        = require('morgan');
const swaggerUi     = require('swagger-ui-express');
require('dotenv').config();

const swaggerSpec                   = require('./config/swagger');
const authRoutes                    = require('./routes/authRoutes');
const taskRoutes                    = require('./routes/taskRoutes');
const { notFound, errorHandler }    = require('./middleware/errorHandler');

const app = express();

/* ─────────────────────────────────────────
   SECURITY MIDDLEWARE
───────────────────────────────────────── */
// Helmet sets security-related HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"], // Required for Swagger UI
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  })
);

/* ─────────────────────────────────────────
   CORS CONFIGURATION
   Allows all origins in development; restrict in production.
───────────────────────────────────────── */
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? (process.env.ALLOWED_ORIGINS || '').split(',')
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
app.use(cors(corsOptions));

/* ─────────────────────────────────────────
   BODY PARSERS
───────────────────────────────────────── */
app.use(express.json({ limit: '10kb' }));       // Limit payload size to prevent DoS
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* ─────────────────────────────────────────
   HTTP REQUEST LOGGER
   'dev' format in development; 'combined' in production
───────────────────────────────────────── */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

/* ─────────────────────────────────────────
   API DOCUMENTATION (Swagger UI)
   Available at: GET /api-docs
───────────────────────────────────────── */
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Smart Task API Docs',
    customCss: '.swagger-ui .topbar { display: none }', // Hide the default Swagger topbar
    swaggerOptions: { persistAuthorization: true },     // Keep auth token between page refreshes
  })
);

/* ─────────────────────────────────────────
   HEALTH CHECK ENDPOINT
───────────────────────────────────────── */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Task Management API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

/* ─────────────────────────────────────────
   API ROUTES
───────────────────────────────────────── */
app.use('/api/auth',  authRoutes);
app.use('/api/tasks', taskRoutes);

/* ─────────────────────────────────────────
   ERROR HANDLING (must be last)
───────────────────────────────────────── */
app.use(notFound);       // Handle 404 – route not found
app.use(errorHandler);   // Global error handler

module.exports = app;
