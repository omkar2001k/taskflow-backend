const UserService = require('../services/user.service');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

class UserController {
  /**
   * GET /api/v1/users/me
   */
  static getProfile = asyncHandler(async (req, res) => {
    const user = await UserService.getCurrentUser(req.user.id);
    return ApiResponse.success(res, 200, 'User profile fetched successfully', { user });
  });

  /**
   * GET /api/v1/users
   */
  static getAllTeamMembers = asyncHandler(async (req, res) => {
    const teamMembers = await UserService.getAllTeamMembers();
    return ApiResponse.success(res, 200, 'Team members fetched successfully', { teamMembers });
  });
}

module.exports = UserController;
