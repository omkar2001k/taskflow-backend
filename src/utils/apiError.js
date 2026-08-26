/**
 * Custom Error class for operational API errors
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP Status Code (e.g. 400, 401, 403, 404, 409, 500)
   * @param {string} message - Error description
   * @param {Array} errors - Optional detailed array of field errors
   * @param {string} stack - Optional custom stack trace
   */
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static badRequest(message, errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Unauthorized access. Token invalid or expired.') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Forbidden. You do not have permission to perform this action.') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Resource already exists') {
    return new ApiError(409, message);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, message);
  }
}

module.exports = ApiError;
