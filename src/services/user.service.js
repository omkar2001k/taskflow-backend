const UserModel = require('../models/user.model');
const ApiError = require('../utils/apiError');

class UserService {
  /**
   * Get current authenticated user profile
   */
  static async getCurrentUser(userId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw ApiError.notFound('User profile not found.');
    }
    return user;
  }

  /**
   * List all team members for task assignment dropdown
   */
  static async getAllTeamMembers() {
    const users = await UserModel.findAll();
    return users;
  }
}

module.exports = UserService;
