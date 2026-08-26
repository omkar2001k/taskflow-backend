const ApiError = require('../utils/apiError');

/**
 * Global Centralized Express Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log error stack for server debugging
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error Handler] ${req.method} ${req.originalUrl}:`, err);
  }

  // Handle MySQL Specific Database Error Codes
  if (err.code === 'ER_DUP_ENTRY') {
    error = ApiError.conflict('A record with this information already exists.');
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    error = ApiError.badRequest('Referenced record does not exist in database.');
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
    error = ApiError.badRequest('Cannot delete record because it is referenced by other resources.');
  }

  // Handle JSON parse error on bad payload
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    error = ApiError.badRequest('Invalid JSON payload provided in request body.');
  }

  // If error is not an instance of ApiError, wrap as 500 Internal Server Error
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = process.env.NODE_ENV === 'production' 
      ? 'An unexpected server error occurred.' 
      : error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, [], err.stack);
  }

  const responsePayload = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors.length > 0 ? error.errors : undefined
  };

  if (process.env.NODE_ENV === 'development') {
    responsePayload.stack = error.stack;
  }

  return res.status(error.statusCode).json(responsePayload);
};

module.exports = errorHandler;
