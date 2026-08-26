const express = require('express');
const { body, param, query } = require('express-validator');
const TaskController = require('../controllers/task.controller');
const validate = require('../middlewares/validate.middleware');
const authenticateToken = require('../middlewares/auth.middleware');

const router = express.Router();

// Protect all task endpoints with JWT auth middleware
router.use(authenticateToken);

// Validation Rules
const createTaskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required.').isLength({ max: 200 }).withMessage('Task title cannot exceed 200 characters.'),
  body('description').optional().trim(),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Status must be one of: TODO, IN_PROGRESS, DONE.'),
  body('assigneeId').optional({ nullable: true }).isInt().withMessage('Assignee ID must be a valid user ID integer.'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid ISO8601 date string (e.g. YYYY-MM-DDTHH:mm:ssZ).')
];

const updateTaskValidation = [
  param('id').isInt().withMessage('Task ID must be a valid integer.'),
  body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty.').isLength({ max: 200 }).withMessage('Task title cannot exceed 200 characters.'),
  body('description').optional().trim(),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Status must be one of: TODO, IN_PROGRESS, DONE.'),
  body('assigneeId').optional({ nullable: true }).isInt().withMessage('Assignee ID must be a valid user ID integer.'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid ISO8601 date string.')
];

const taskIdValidation = [
  param('id').isInt().withMessage('Task ID must be a valid integer.')
];

const getTasksValidation = [
  query('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Status filter must be one of: TODO, IN_PROGRESS, DONE.'),
  query('search').optional().trim(),
  query('assigneeId').optional().isInt().withMessage('Assignee ID filter must be a valid integer.'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page number must be an integer >= 1.'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Page limit must be between 1 and 100.'),
  query('sortBy').optional().isIn(['created_at', 'due_date', 'title', 'status']).withMessage('Invalid sortBy parameter.'),
  query('sortOrder').optional().isIn(['ASC', 'DESC', 'asc', 'desc']).withMessage('sortOrder must be ASC or DESC.')
];

// Task Routes
router.post('/', createTaskValidation, validate, TaskController.createTask);
router.get('/', getTasksValidation, validate, TaskController.getTasks);
router.get('/:id', taskIdValidation, validate, TaskController.getTaskById);
router.put('/:id', updateTaskValidation, validate, TaskController.updateTask);
router.delete('/:id', taskIdValidation, validate, TaskController.deleteTask);

module.exports = router;
