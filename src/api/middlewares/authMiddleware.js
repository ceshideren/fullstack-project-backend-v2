/*
 * @Author: Donghao Chen
 * @LastEditors: Donghao Chen
 * @Description:
 */
const jwt = require('jsonwebtoken');
const config = require('../../infrastructure/config');

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('未提供认证令牌');
      error.statusCode = 401;
      error.code = 'UNAUTHORIZED';
      return next(error);
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwtSecret);

    req.user = {
      id: decoded.userId,
      username: decoded.username,
      roleId: decoded.roleId
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const authError = new Error('令牌已过期');
      authError.statusCode = 401;
      authError.code = 'TOKEN_EXPIRED';
      return next(authError);
    }
    const authError = new Error('无效的认证令牌');
    authError.statusCode = 401;
    authError.code = 'INVALID_TOKEN';
    return next(authError);
  }
}

module.exports = authMiddleware;
