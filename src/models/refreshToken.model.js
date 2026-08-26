const { pool } = require('../config/db');

class RefreshTokenModel {
  /**
   * Save refresh token hash in database
   */
  static async save({ userId, tokenHash, expiresAt }) {
    const query = `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES (?, ?, ?)
    `;
    const [result] = await pool.execute(query, [userId, tokenHash, expiresAt]);
    return result.insertId;
  }

  /**
   * Find active refresh token record by token hash
   */
  static async findByTokenHash(tokenHash) {
    const query = `
      SELECT id, user_id, token_hash, expires_at, created_at
      FROM refresh_tokens
      WHERE token_hash = ? AND expires_at > NOW()
    `;
    const [rows] = await pool.execute(query, [tokenHash]);
    return rows[0] || null;
  }

  /**
   * Delete specific refresh token (used during Logout)
   */
  static async deleteByTokenHash(tokenHash) {
    const query = `
      DELETE FROM refresh_tokens
      WHERE token_hash = ?
    `;
    const [result] = await pool.execute(query, [tokenHash]);
    return result.affectedRows > 0;
  }

  /**
   * Revoke all refresh tokens for a given user (used during Security Revoke / Password Reset)
   */
  static async deleteAllByUserId(userId) {
    const query = `
      DELETE FROM refresh_tokens
      WHERE user_id = ?
    `;
    const [result] = await pool.execute(query, [userId]);
    return result.affectedRows;
  }
}

module.exports = RefreshTokenModel;
