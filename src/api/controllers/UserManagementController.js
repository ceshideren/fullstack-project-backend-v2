const userManagementService = require('../../application/services/UserManagementService');
const ApiResponse = require('../../utils/ApiResponse');

class UserManagementController {
  static async getUserInfo(req, res, next) {
    try {
      const user = await userManagementService.getUserInfo(req.user.id);
      res.status(200).json(ApiResponse.success(user, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async getUser(req, res, next) {
    try {
      const user = await userManagementService.getUserById(req.params.id);
      res.status(200).json(ApiResponse.success(user, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async listUsers(req, res, next) {
    try {
      const result = await userManagementService.listUsers(req.query);
      res.status(200).json(ApiResponse.paginated(
        result.list,
        result.total,
        result.pagination.page,
        result.pagination.pageSize,
        '获取成功'
      ));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async createUser(req, res, next) {
    try {
      const user = await userManagementService.createUser(req.body);
      res.status(201).json(ApiResponse.success(user, '创建成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async updateUser(req, res, next) {
    try {
      const user = await userManagementService.updateUser(req.params.id, req.body);
      res.status(200).json(ApiResponse.success(user, '更新成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      await userManagementService.deleteUser(req.params.id, req.user.id);
      res.status(200).json(ApiResponse.success(null, '删除成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword, confirmPassword } = req.body;
      await userManagementService.changePassword(req.user.id, oldPassword, newPassword, confirmPassword);
      res.status(200).json(ApiResponse.success(null, '密码修改成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }
}

module.exports = UserManagementController;
