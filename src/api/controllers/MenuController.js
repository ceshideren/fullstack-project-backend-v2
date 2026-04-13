const menuService = require('../../application/services/MenuService');
const ApiResponse = require('../../utils/ApiResponse');

class MenuController {
  static async getMenuTree(req, res, next) {
    try {
      const { keyword } = req.body || {};
      const menus = await menuService.getMenuTree(keyword);
      res.status(200).json(ApiResponse.success(menus, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async getMenu(req, res, next) {
    try {
      const menu = await menuService.getMenuById(req.params.id);
      res.status(200).json(ApiResponse.success(menu, '获取成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async createMenu(req, res, next) {
    try {
      const menu = await menuService.createMenu(req.body);
      res.status(201).json(ApiResponse.success(menu, '创建成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async updateMenu(req, res, next) {
    try {
      const menu = await menuService.updateMenu(req.params.id, req.body);
      res.status(200).json(ApiResponse.success(menu, '更新成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }

  static async deleteMenu(req, res, next) {
    try {
      await menuService.deleteMenu(req.params.id);
      res.status(200).json(ApiResponse.success(null, '删除成功'));
    } catch (error) {
      error.statusCode = error.statusCode || 500;
      next(error);
    }
  }
}

module.exports = MenuController;
