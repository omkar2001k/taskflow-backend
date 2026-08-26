/**
 * Standardized API Response Wrapper
 */
class ApiResponse {
  /**
   * Send a successful JSON response
   * @param {object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   * @param {object|array} data - Response payload
   * @param {object} meta - Optional pagination/metadata
   */
  static success(res, statusCode = 200, message = 'Success', data = null, meta = null) {
    const payload = {
      success: true,
      statusCode,
      message,
      data
    };

    if (meta) {
      payload.meta = meta;
    }

    return res.status(statusCode).json(payload);
  }
}

module.exports = ApiResponse;
