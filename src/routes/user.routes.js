const express = require('express');
const UserController = require('../controllers/user.controller');
const authenticateToken = require('../middlewares/auth.middleware');

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

router.get('/me', UserController.getProfile);
router.get('/', UserController.getAllTeamMembers);

module.exports = router;
