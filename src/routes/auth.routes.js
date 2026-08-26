const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const authenticateToken = require('../middlewares/auth.middleware');

const router = express.Router();

// Validation Rules
const signupValidation = [
  body('name').trim().notEmpty().withMessage('Full name is required.').isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),
  body('email').trim().notEmpty().withMessage('Email address is required.').isEmail().withMessage('Must be a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.')
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email address is required.').isEmail().withMessage('Must be a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.')
];

const refreshTokenValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required.')
];

// Routes
router.post('/signup', signupValidation, validate, AuthController.signup);
router.post('/login', loginValidation, validate, AuthController.login);
router.post('/refresh-token', refreshTokenValidation, validate, AuthController.refreshToken);
router.post('/logout', AuthController.logout);
router.get('/me', authenticateToken, AuthController.getMe);

module.exports = router;
