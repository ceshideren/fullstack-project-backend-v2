const prisma = require('../../infrastructure/db/prisma');

class MenuService {
  buildMenuTree(menus, parentId = null) {
    return menus
      .filter((menu) => menu.parentId === parentId)
      .map((menu) => ({
        ...menu,
        children: this.buildMenuTree(menus, menu.id)
      }));
  }

  async getMenuTree(keyword = null) {
    const where = keyword
      ? { name: { contains: keyword.trim(), mode: 'insensitive' } }
      : {};

    const menus = await prisma.menu.findMany({
      where,
      orderBy: { sort: 'asc' }
    });

    return this.buildMenuTree(menus);
  }

  async getMenuById(id) {
    const menu = await prisma.menu.findUnique({
      where: { id: parseInt(id) }
    });

    if (!menu) {
      const error = new Error('菜单不存在');
      error.statusCode = 404;
      error.code = 'MENU_NOT_FOUND';
      throw error;
    }

    return menu;
  }

  async createMenu(data) {
    const { name, path, icon, component, sort, parentId, status } = data;

    if (!name) {
      const error = new Error('菜单名称不能为空');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    if (parentId) {
      const parentMenu = await prisma.menu.findUnique({
        where: { id: parentId }
      });

      if (!parentMenu) {
        const error = new Error('父菜单不存在');
        error.statusCode = 400;
        error.code = 'PARENT_MENU_NOT_FOUND';
        throw error;
      }
    }

    const menu = await prisma.menu.create({
      data: {
        name,
        path,
        icon,
        component,
        sort: sort ?? 0,
        parentId,
        status: status ?? 1
      }
    });

    return menu;
  }

  async updateMenu(id, data) {
    const { name, path, icon, component, sort, parentId, status } = data;

    const existingMenu = await prisma.menu.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingMenu) {
      const error = new Error('菜单不存在');
      error.statusCode = 404;
      error.code = 'MENU_NOT_FOUND';
      throw error;
    }

    if (parentId === parseInt(id)) {
      const error = new Error('不能将自己设为父菜单');
      error.statusCode = 400;
      error.code = 'INVALID_PARENT';
      throw error;
    }

    if (parentId) {
      const hasCircularReference = await this.checkCircularReference(
        parseInt(id),
        parentId
      );
      if (hasCircularReference) {
        const error = new Error('不能创建循环引用');
        error.statusCode = 400;
        error.code = 'CIRCULAR_REFERENCE';
        throw error;
      }
    }

    const menu = await prisma.menu.update({
      where: { id: parseInt(id) },
      data: {
        name,
        path,
        icon,
        component,
        sort,
        parentId,
        status
      }
    });

    return menu;
  }

  async checkCircularReference(menuId, newParentId) {
    let currentId = newParentId;
    const visited = new Set();

    while (currentId !== null) {
      if (visited.has(currentId)) return true;
      visited.add(currentId);

      const menu = await prisma.menu.findUnique({
        where: { id: currentId },
        select: { parentId: true }
      });

      if (!menu) return false;
      if (menu.parentId === menuId) return true;

      currentId = menu.parentId;
    }

    return false;
  }

  async deleteMenu(id) {
    const menuId = parseInt(id);

    const existingMenu = await prisma.menu.findUnique({
      where: { id: menuId }
    });

    if (!existingMenu) {
      const error = new Error('菜单不存在');
      error.statusCode = 404;
      error.code = 'MENU_NOT_FOUND';
      throw error;
    }

    const childrenCount = await prisma.menu.count({
      where: { parentId: menuId }
    });

    if (childrenCount > 0) {
      const error = new Error('该菜单下有子菜单，无法删除');
      error.statusCode = 400;
      error.code = 'HAS_CHILDREN';
      throw error;
    }

    await prisma.menu.delete({
      where: { id: menuId }
    });

    return null;
  }
}

module.exports = new MenuService();
