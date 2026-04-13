const prisma = require('../../infrastructure/db/prisma');

class PermissionService {
  async listPermissions() {
    const permissions = await prisma.permission.findMany({
      orderBy: { createdAt: 'desc' }
    });

    return permissions;
  }

  async getPermissionById(id) {
    const permission = await prisma.permission.findUnique({
      where: { id: parseInt(id) },
      include: {
        rolePermissions: {
          include: { role: true }
        }
      }
    });

    if (!permission) {
      const error = new Error('权限不存在');
      error.statusCode = 404;
      error.code = 'PERMISSION_NOT_FOUND';
      throw error;
    }

    const roles = permission.rolePermissions.map(rp => rp.role);

    return {
      ...permission,
      roles
    };
  }

  async createPermission(data) {
    const { name, code, description } = data;

    if (!name || !code) {
      const error = new Error('缺少必需参数');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    const existingPermission = await prisma.permission.findUnique({
      where: { code }
    });

    if (existingPermission) {
      const error = new Error('权限编码已存在');
      error.statusCode = 400;
      error.code = 'DUPLICATE_CODE';
      throw error;
    }

    const permission = await prisma.permission.create({
      data: { name, code, description }
    });

    return permission;
  }

  async updatePermission(id, data) {
    const { name, description } = data;

    const existingPermission = await prisma.permission.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingPermission) {
      const error = new Error('权限不存在');
      error.statusCode = 404;
      error.code = 'PERMISSION_NOT_FOUND';
      throw error;
    }

    const permission = await prisma.permission.update({
      where: { id: parseInt(id) },
      data: { name, description }
    });

    return permission;
  }

  async deletePermission(id) {
    const permissionId = parseInt(id);

    const existingPermission = await prisma.permission.findUnique({
      where: { id: permissionId }
    });

    if (!existingPermission) {
      const error = new Error('权限不存在');
      error.statusCode = 404;
      error.code = 'PERMISSION_NOT_FOUND';
      throw error;
    }

    await prisma.rolePermission.deleteMany({
      where: { permissionId }
    });

    await prisma.permission.delete({
      where: { id: permissionId }
    });

    return null;
  }
}

module.exports = new PermissionService();
