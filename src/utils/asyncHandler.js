/**
 * Wraps async route handlers to automatically catch rejected promises
 * and forward them to Express global error handling middleware.
 * @param {Function} fn - Async controller function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
