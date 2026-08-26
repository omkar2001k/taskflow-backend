const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { checkConnection, pool } = require('./config/db');

const PORT = process.env.PORT || 5000;

// Catch Uncaught Exceptions
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION] Shutting down due to uncaught exception:', err);
  process.exit(1);
});

// Start Express Server & Initialize DB Pool
const startServer = async () => {
  console.log('[Server Startup] Initializing TaskFlow Backend...');

  // Test MySQL Connection on Startup
  const isDbReady = await checkConnection();
  if (!isDbReady) {
    console.warn('[Server Startup Warning] MySQL Connection pool could not establish immediate connection. Server will attempt to reconnect on request.');
  }

  const server = app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 TaskFlow REST API server running on port: ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/v1/health`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
    console.log(`=======================================================`);
  });

  // Handle Unhandled Promise Rejections
  process.on('unhandledRejection', (err) => {
    console.error('[UNHANDLED REJECTION] Shutting down due to unhandled promise rejection:', err);
    server.close(() => {
      process.exit(1);
    });
  });

  // Graceful Shutdown on Termination Signals
  const gracefulShutdown = (signal) => {
    console.log(`[${signal}] Received termination signal. Closing HTTP server and database pool...`);
    server.close(async () => {
      try {
        await pool.end();
        console.log('[Database] MySQL Connection pool successfully closed.');
        process.exit(0);
      } catch (err) {
        console.error('[Database Error] Error closing MySQL connection pool:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

startServer();
