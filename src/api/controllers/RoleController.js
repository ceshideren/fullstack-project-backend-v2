const roleService = require('../../application/services/RoleService');
const ApiResponse = require('../../utils/ApiResponse');

class RoleController {
  static async listRoles(req, res, next) {
    try {
      const roles = await roleService.listRoles();
      res.status(200).json(ApiResponse.success(roles, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async getRole(req, res, next) {
    try {
      const role = await roleService.getRoleById(req.params.id);
      res.status(200).json(ApiResponse.success(role, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async createRole(req, res, next) {
    try {
      const role = await roleService.createRole(req.body);
      res.status(201).json(ApiResponse.success(role, '创建成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async updateRole(req, res, next) {
    try {
      const role = await roleService.updateRole(req.params.id, req.body);
      res.status(200).json(ApiResponse.success(role, '更新成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async deleteRole(req, res, next) {
    try {
      await roleService.deleteRole(req.params.id);
      res.status(200).json(ApiResponse.success(null, '删除成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }
}

module.exports = RoleController;
