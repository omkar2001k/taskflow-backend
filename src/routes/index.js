const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const taskRoutes = require('./task.routes');
const { checkConnection } = require('../config/db');

const router = express.Router();

/**
 * GET /api/v1/health
 * Health check endpoint for database & server uptime monitoring
 */
router.get('/health', async (req, res) => {
  const isDbConnected = await checkConnection();
  
  const healthData = {
    status: isDbConnected ? 'UP' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: isDbConnected ? 'CONNECTED' : 'DISCONNECTED'
    }
  };

  const statusCode = isDbConnected ? 200 : 503;
  res.status(statusCode).json({
    success: isDbConnected,
    statusCode,
    message: isDbConnected ? 'TaskFlow REST API is fully operational.' : 'Database connection unavailable.',
    data: healthData
  });
});

// Mount Sub-routers
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);

module.exports = router;
