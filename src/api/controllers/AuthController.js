const authService = require('../../application/services/AuthService');
const ApiResponse = require('../../utils/ApiResponse');

class AuthController {
  static async login(req, res, next) {
    try {
      const { username, password } = req.body;
      const result = await authService.login(username, password);
      res.status(200).json(ApiResponse.success(result, '登录成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }
}

module.exports = AuthController;
