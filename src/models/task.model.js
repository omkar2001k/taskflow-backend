const { pool } = require('../config/db');

class TaskModel {
  /**
   * Create a new task in MySQL
   */
  static async create({ title, description, status = 'TODO', createdBy, assigneeId = null, dueDate = null }) {
    const query = `
      INSERT INTO tasks (title, description, status, created_by, assignee_id, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      title,
      description || null,
      status,
      createdBy,
      assigneeId || null,
      dueDate || null
    ]);
    return result.insertId;
  }

  /**
   * Find task by ID with creator and assignee user details JOINed
   */
  static async findById(id) {
    const query = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.due_date,
        t.created_at,
        t.updated_at,
        cb.id AS creator_id,
        cb.name AS creator_name,
        cb.email AS creator_email,
        cb.avatar_url AS creator_avatar,
        au.id AS assignee_id,
        au.name AS assignee_name,
        au.email AS assignee_email,
        au.avatar_url AS assignee_avatar
      FROM tasks t
      JOIN users cb ON t.created_by = cb.id
      LEFT JOIN users au ON t.assignee_id = au.id
      WHERE t.id = ?
    `;
    const [rows] = await pool.execute(query, [id]);
    if (!rows.length) return null;

    return TaskModel._formatTaskRow(rows[0]);
  }

  /**
   * Find list of tasks with optional filtering, search, pagination, and sorting
   */
  static async findAll({ status, search, assigneeId, page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'DESC' }) {
    const params = [];
    let whereConditions = [];

    if (status) {
      whereConditions.push('t.status = ?');
      params.push(status);
    }

    if (assigneeId) {
      whereConditions.push('t.assignee_id = ?');
      params.push(assigneeId);
    }

    if (search && search.trim() !== '') {
      whereConditions.push('(t.title LIKE ? OR t.description LIKE ?)');
      const searchTerm = `%${search.trim()}%`;
      params.push(searchTerm, searchTerm);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Allowed sort columns for SQL injection safety
    const allowedSortColumns = {
      created_at: 't.created_at',
      due_date: 't.due_date',
      title: 't.title',
      status: 't.status'
    };
    const sortColumn = allowedSortColumns[sortBy] || 't.created_at';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Count Total Matching Records for Pagination
    const countQuery = `SELECT COUNT(*) AS total FROM tasks t ${whereClause}`;
    const [countRows] = await pool.execute(countQuery, params);
    const totalItems = countRows[0].total;

    // Pagination calculations
    const numericPage = Math.max(1, parseInt(page, 10));
    const numericLimit = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const offset = (numericPage - 1) * numericLimit;

    // Execute Main Paginated Query
    // mysql2 execute supports limit/offset parameters when passed as numbers or concatenated after validation
    const mainQuery = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.due_date,
        t.created_at,
        t.updated_at,
        cb.id AS creator_id,
        cb.name AS creator_name,
        cb.email AS creator_email,
        cb.avatar_url AS creator_avatar,
        au.id AS assignee_id,
        au.name AS assignee_name,
        au.email AS assignee_email,
        au.avatar_url AS assignee_avatar
      FROM tasks t
      JOIN users cb ON t.created_by = cb.id
      LEFT JOIN users au ON t.assignee_id = au.id
      ${whereClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT ${numericLimit} OFFSET ${offset}
    `;

    const [rows] = await pool.execute(mainQuery, params);

    return {
      tasks: rows.map(TaskModel._formatTaskRow),
      pagination: {
        totalItems,
        currentPage: numericPage,
        totalPages: Math.ceil(totalItems / numericLimit),
        limit: numericLimit
      }
    };
  }

  /**
   * Update an existing task dynamically based on provided fields
   */
  static async update(id, updates) {
    const fields = [];
    const values = [];

    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.assigneeId !== undefined) {
      fields.push('assignee_id = ?');
      values.push(updates.assigneeId || null);
    }
    if (updates.dueDate !== undefined) {
      fields.push('due_date = ?');
      values.push(updates.dueDate || null);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const query = `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result.affectedRows > 0;
  }

  /**
   * Delete task by ID
   */
  static async delete(id) {
    const query = `DELETE FROM tasks WHERE id = ?`;
    const [result] = await pool.execute(query, [id]);
    return result.affectedRows > 0;
  }

  /**
   * Helper function to transform SQL JOIN columns into structured nested JSON object
   */
  static _formatTaskRow(row) {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      dueDate: row.due_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      createdBy: {
        id: row.creator_id,
        name: row.creator_name,
        email: row.creator_email,
        avatarUrl: row.creator_avatar
      },
      assignee: row.assignee_id ? {
        id: row.assignee_id,
        name: row.assignee_name,
        email: row.assignee_email,
        avatarUrl: row.assignee_avatar
      } : null
    };
  }
}

module.exports = TaskModel;
