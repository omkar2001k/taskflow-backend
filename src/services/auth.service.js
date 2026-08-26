const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const RefreshTokenModel = require('../models/refreshToken.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken, hashToken } = require('../utils/jwt');
const ApiError = require('../utils/apiError');

class AuthService {
  /**
   * Register a new user
   */
  static async signup({ name, email, password }) {
    // 1. Check if email is already registered
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      throw ApiError.conflict('An account with this email address already exists.');
    }

    // 2. Hash password with bcrypt
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3. Generate default avatar URL
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

    // 4. Create user record
    const userId = await UserModel.create({
      name,
      email,
      passwordHash,
      avatarUrl
    });

    const user = await UserModel.findById(userId);

    // 5. Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 6. Save Refresh Token in Database
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await RefreshTokenModel.save({ userId: user.id, tokenHash, expiresAt });

    return {
      user,
      tokens: {
        accessToken,
        refreshToken
      }
    };
  }

  /**
   * Authenticate user & issue tokens
   */
  static async login({ email, password }) {
    // 1. Find user by email
    const userWithPassword = await UserModel.findByEmail(email);
    if (!userWithPassword) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    // 2. Compare password with hashed password
    const isPasswordValid = await bcrypt.compare(password, userWithPassword.password_hash);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    const user = {
      id: userWithPassword.id,
      name: userWithPassword.name,
      email: userWithPassword.email,
      avatarUrl: userWithPassword.avatar_url,
      createdAt: userWithPassword.created_at
    };

    // 3. Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 4. Save Refresh Token Hash in Database
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await RefreshTokenModel.save({ userId: user.id, tokenHash, expiresAt });

    return {
      user,
      tokens: {
        accessToken,
        refreshToken
      }
    };
  }

  /**
   * Refresh JWT Access Token using valid Refresh Token
   */
  static async refreshToken(rawRefreshToken) {
    if (!rawRefreshToken) {
      throw ApiError.badRequest('Refresh token is required.');
    }

    // 1. Verify JWT signature & expiration
    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch (err) {
      throw ApiError.unauthorized('Refresh token is invalid or expired. Please log in again.');
    }

    // 2. Check token record in database
    const tokenHash = hashToken(rawRefreshToken);
    const tokenRecord = await RefreshTokenModel.findByTokenHash(tokenHash);

    if (!tokenRecord) {
      throw ApiError.unauthorized('Refresh token has been revoked or expired.');
    }

    // 3. Find user
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      throw ApiError.unauthorized('User associated with this token no longer exists.');
    }

    // 4. Generate new Access Token
    const newAccessToken = generateAccessToken(user);

    return {
      accessToken: newAccessToken
    };
  }

  /**
   * Logout user & revoke refresh token
   */
  static async logout(rawRefreshToken) {
    if (!rawRefreshToken) {
      return true; // Idempotent logout
    }

    const tokenHash = hashToken(rawRefreshToken);
    await RefreshTokenModel.deleteByTokenHash(tokenHash);
    return true;
  }
}

module.exports = AuthService;
