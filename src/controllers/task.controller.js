const TaskService = require('../services/task.service');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

class TaskController {
  /**
   * POST /api/v1/tasks
   */
  static createTask = asyncHandler(async (req, res) => {
    const { title, description, status, assigneeId, dueDate } = req.body;
    const createdBy = req.user.id;

    const task = await TaskService.createTask({
      title,
      description,
      status,
      assigneeId,
      dueDate,
      createdBy
    });

    return ApiResponse.success(res, 201, 'Task created successfully', { task });
  });

  /**
   * GET /api/v1/tasks
   */
  static getTasks = asyncHandler(async (req, res) => {
    const { status, search, assigneeId, page, limit, sortBy, sortOrder } = req.query;

    const result = await TaskService.getTasks({
      status,
      search,
      assigneeId,
      page,
      limit,
      sortBy,
      sortOrder
    });

    return ApiResponse.success(
      res, 
      200, 
      'Tasks retrieved successfully', 
      { tasks: result.tasks }, 
      result.pagination
    );
  });

  /**
   * GET /api/v1/tasks/:id
   */
  static getTaskById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const task = await TaskService.getTaskById(id);
    return ApiResponse.success(res, 200, 'Task details retrieved successfully', { task });
  });

  /**
   * PUT /api/v1/tasks/:id
   */
  static updateTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, status, assigneeId, dueDate } = req.body;

    const updatedTask = await TaskService.updateTask(id, {
      title,
      description,
      status,
      assigneeId,
      dueDate
    });

    return ApiResponse.success(res, 200, 'Task updated successfully', { task: updatedTask });
  });

  /**
   * DELETE /api/v1/tasks/:id
   */
  static deleteTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    await TaskService.deleteTask(id);
    return ApiResponse.success(res, 200, `Task with ID ${id} deleted successfully`);
  });
}

module.exports = TaskController;
