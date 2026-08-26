const TaskModel = require('../models/task.model');
const UserModel = require('../models/user.model');
const ApiError = require('../utils/apiError');

class TaskService {
  /**
   * Create a new task
   */
  static async createTask({ title, description, status, assigneeId, dueDate, createdBy }) {
    // 1. Verify assignee exists if provided
    if (assigneeId) {
      const assignee = await UserModel.findById(assigneeId);
      if (!assignee) {
        throw ApiError.badRequest(`Assigned user with ID ${assigneeId} does not exist.`);
      }
    }

    // 2. Insert task into database
    const taskId = await TaskModel.create({
      title,
      description,
      status: status || 'TODO',
      createdBy,
      assigneeId,
      dueDate
    });

    // 3. Return full populated task object
    return await TaskModel.findById(taskId);
  }

  /**
   * Get list of tasks with filters
   */
  static async getTasks(filters) {
    return await TaskModel.findAll(filters);
  }

  /**
   * Get specific task by ID
   */
  static async getTaskById(id) {
    const task = await TaskModel.findById(id);
    if (!task) {
      throw ApiError.notFound(`Task with ID ${id} not found.`);
    }
    return task;
  }

  /**
   * Update task by ID
   */
  static async updateTask(id, updates) {
    // 1. Check if task exists
    const existingTask = await TaskModel.findById(id);
    if (!existingTask) {
      throw ApiError.notFound(`Task with ID ${id} not found.`);
    }

    // 2. If updating assignee, verify assignee user exists
    if (updates.assigneeId) {
      const assignee = await UserModel.findById(updates.assigneeId);
      if (!assignee) {
        throw ApiError.badRequest(`Assigned user with ID ${updates.assigneeId} does not exist.`);
      }
    }

    // 3. Perform update
    const updated = await TaskModel.update(id, updates);
    if (!updated) {
      throw ApiError.internal('Failed to update task.');
    }

    // 4. Return updated task object
    return await TaskModel.findById(id);
  }

  /**
   * Delete task by ID
   */
  static async deleteTask(id) {
    const existingTask = await TaskModel.findById(id);
    if (!existingTask) {
      throw ApiError.notFound(`Task with ID ${id} not found.`);
    }

    await TaskModel.delete(id);
    return true;
  }
}

module.exports = TaskService;
