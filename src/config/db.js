const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// Create MySQL Connection Pool following industry best practices
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'taskflow_db',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  timezone: 'Z'
});

/**
 * Health check helper to verify MySQL connectivity at application startup
 */
const checkConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`[Database] MySQL Connection Pool successfully initialized (${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME})`);
    connection.release();
    return true;
  } catch (error) {
    console.error('[Database Error] Unable to connect to MySQL database:', error.message);
    return false;
  }
};

module.exports = {
  pool,
  checkConnection
};
