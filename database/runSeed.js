const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const runSeed = async () => {
  console.log('[Seed Utility] Connecting to MySQL server...');
  
  // Connect without database selected initially to create DB if needed
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    console.log('[Seed Utility] Executing database/schema.sql...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await connection.query(schemaSql);
    console.log('✅ Schema created successfully!');

    console.log('[Seed Utility] Executing database/seed.sql...');
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await connection.query(seedSql);
    console.log('✅ Seed data inserted successfully!');

    console.log('\n🎉 Database setup complete! Sample users and tasks are ready in MySQL.');
  } catch (error) {
    console.error('❌ Error executing database scripts:', error.message);
  } finally {
    await connection.end();
  }
};

runSeed();
