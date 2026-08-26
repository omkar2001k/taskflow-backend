const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/error.middleware');
const ApiError = require('./utils/apiError');

const app = express();

// 1. Security Middleware
app.use(helmet({
  contentSecurityPolicy: false
}));

// 2. CORS Middleware
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']
};
app.use(cors(corsOptions));

// 3. Request Logging Middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// 4. Request Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Mount Swagger API Documentation Interface
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get(['/swagger', '/docs', '/api/v1/docs'], (req, res) => res.redirect('/api-docs'));

// Handle Favicon Requests (prevents browser 404 log noise)
app.get('/favicon.ico', (req, res) => res.status(204).end());

// 6. Root Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'TaskFlow REST API',
    version: '1.0.0',
    swaggerDocs: 'http://localhost:5000/api-docs',
    healthCheck: 'http://localhost:5000/api/v1/health',
    status: 'Running'
  });
});

// 7. Mount Version 1 API Routes
app.use('/api/v1', apiRoutes);

// 7. Handle Unmatched 404 Routes
app.use((req, res, next) => {
  next(ApiError.notFound(`Cannot ${req.method} ${req.originalUrl}. Route not found.`));
});

// 8. Global Centralized Error Handling Middleware
app.use(errorHandler);

module.exports = app;
