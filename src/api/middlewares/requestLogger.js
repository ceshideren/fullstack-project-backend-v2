const { v4: uuidv4 } = require('uuid');
const logger = require('../../infrastructure/logger');

function requestLogger(req, res, next) {
  req.traceId = req.headers['x-trace-id'] || uuidv4();
  const start = Date.now();

  res.on('finish', () => {
    const cost = Date.now() - start;
    logger.info({
      traceId: req.traceId,
      userId: req.user ? req.user.id : null,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      cost: `${cost}ms`,
      result: res.statusCode >= 400 ? 'error' : 'success'
    });
  });

  next();
}

module.exports = requestLogger;
