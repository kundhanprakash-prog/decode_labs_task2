/**
 * @file config/swagger.js
 * @description Swagger/OpenAPI 3.0 configuration for API documentation.
 * Accessible at GET /api-docs when the server is running.
 */

const swaggerJsDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Task Management API',
      version: '1.0.0',
      description: `
## Overview
A production-ready RESTful API for managing tasks with JWT authentication,
role-based access control, and full CRUD operations.

## Authentication
This API uses **Bearer Token** authentication.
Include the JWT token in every protected request:
\`Authorization: Bearer <your_token>\`

## Rate Limiting
- Auth endpoints: **10 requests / 15 min**
- API endpoints: **100 requests / 15 min**
      `,
      contact: {
        name: 'API Support',
        email: 'support@smarttaskapi.com',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
      {
        url: 'https://smart-task-api.onrender.com',
        description: 'Production Server (Render)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // ── Auth Schemas ────────────────────
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name:     { type: 'string', example: 'John Doe' },
            email:    { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', minLength: 6, example: 'Secret123' },
            role:     { type: 'string', enum: ['user', 'admin'], example: 'user' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email:    { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', example: 'Secret123' },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id:       { type: 'string' },
            name:      { type: 'string' },
            email:     { type: 'string' },
            role:      { type: 'string' },
            isActive:  { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        // ── Task Schemas ────────────────────
        Task: {
          type: 'object',
          properties: {
            _id:         { type: 'string' },
            title:       { type: 'string' },
            description: { type: 'string' },
            priority:    { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
            status:      { type: 'string', enum: ['todo', 'in_progress', 'review', 'done'] },
            dueDate:     { type: 'string', format: 'date-time' },
            tags:        { type: 'array', items: { type: 'string' } },
            isOverdue:   { type: 'boolean' },
            createdAt:   { type: 'string', format: 'date-time' },
            updatedAt:   { type: 'string', format: 'date-time' },
          },
        },
        // ── Common Response ─────────────────
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data:    { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },
    // Global security (overridden per-route for public endpoints)
    security: [{ bearerAuth: [] }],
  },
  // Paths to files containing @swagger JSDoc annotations
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsDoc(options);

module.exports = swaggerSpec;
