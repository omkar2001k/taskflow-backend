const { pool } = require('../config/db');

class UserModel {
  /**
   * Create a new user in database
   */
  static async create({ name, email, passwordHash, avatarUrl = null }) {
    const query = `
      INSERT INTO users (name, email, password_hash, avatar_url)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [name, email, passwordHash, avatarUrl]);
    return result.insertId;
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const query = `
      SELECT id, name, email, password_hash, avatar_url, created_at, updated_at
      FROM users
      WHERE email = ?
    `;
    const [rows] = await pool.execute(query, [email]);
    return rows[0] || null;
  }

  /**
   * Find user by ID (excluding password_hash by default)
   */
  static async findById(id) {
    const query = `
      SELECT id, name, email, avatar_url, created_at, updated_at
      FROM users
      WHERE id = ?
    `;
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  /**
   * Get list of all registered users (Team Members view)
   */
  static async findAll() {
    const query = `
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.avatar_url, 
        u.created_at,
        COUNT(t.id) AS assigned_tasks_count
      FROM users u
      LEFT JOIN tasks t ON u.id = t.assignee_id
      GROUP BY u.id
      ORDER BY u.name ASC
    `;
    const [rows] = await pool.execute(query);
    return rows;
  }
}

module.exports = UserModel;
