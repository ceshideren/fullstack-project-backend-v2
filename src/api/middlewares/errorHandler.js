const logger = require('../../infrastructure/logger');

function errorHandler(err, req, res, _next) {
  logger.error({
    traceId: req.traceId,
    message: err.message,
    stack: err.stack
  });

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server error',
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Server error',
      traceId: req.traceId
    }
  });
}

module.exports = errorHandler;
