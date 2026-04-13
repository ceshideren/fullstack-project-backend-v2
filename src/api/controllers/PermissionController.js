const permissionService = require('../../application/services/PermissionService');
const ApiResponse = require('../../utils/ApiResponse');

class PermissionController {
  static async listPermissions(req, res, next) {
    try {
      const permissions = await permissionService.listPermissions();
      res.status(200).json(ApiResponse.success(permissions, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async getPermission(req, res, next) {
    try {
      const permission = await permissionService.getPermissionById(req.params.id);
      res.status(200).json(ApiResponse.success(permission, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async createPermission(req, res, next) {
    try {
      const permission = await permissionService.createPermission(req.body);
      res.status(201).json(ApiResponse.success(permission, '创建成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async updatePermission(req, res, next) {
    try {
      const permission = await permissionService.updatePermission(req.params.id, req.body);
      res.status(200).json(ApiResponse.success(permission, '更新成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async deletePermission(req, res, next) {
    try {
      await permissionService.deletePermission(req.params.id);
      res.status(200).json(ApiResponse.success(null, '删除成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }
}

module.exports = PermissionController;
