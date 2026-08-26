const AuthService = require('../services/auth.service');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

class AuthController {
  /**
   * POST /api/v1/auth/signup
   */
  static signup = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const result = await AuthService.signup({ name, email, password });
    return ApiResponse.success(res, 201, 'User registered successfully', result);
  });

  /**
   * POST /api/v1/auth/login
   */
  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await AuthService.login({ email, password });
    return ApiResponse.success(res, 200, 'Login successful', result);
  });

  /**
   * POST /api/v1/auth/refresh-token
   */
  static refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshToken(refreshToken);
    return ApiResponse.success(res, 200, 'Access token refreshed successfully', result);
  });

  /**
   * POST /api/v1/auth/logout
   */
  static logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    await AuthService.logout(refreshToken);
    return ApiResponse.success(res, 200, 'Logged out successfully');
  });

  /**
   * GET /api/v1/auth/me
   */
  static getMe = asyncHandler(async (req, res) => {
    return ApiResponse.success(res, 200, 'Authenticated user profile retrieved', {
      user: req.user
    });
  });
}

module.exports = AuthController;
