const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/apiError');

/**
 * Authentication Middleware to protect REST API endpoints
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return next(ApiError.unauthorized('Access denied. No authorization header provided.'));
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return next(ApiError.unauthorized('Access denied. Invalid Authorization header format. Expected "Bearer <token>".'));
  }

  const token = parts[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // Attach user payload { id, email, name } to request
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Access token has expired. Please refresh your token.'));
    }
    return next(ApiError.unauthorized('Invalid authorization token.'));
  }
};

module.exports = authenticateToken;
