const prisma = require('../../infrastructure/db/prisma');

class RoleService {
  normalizeStatus(value, defaultValue = 1) {
    if (value === undefined || value === null) {
      return defaultValue;
    }
    if (typeof value === 'boolean') {
      return value ? 1 : 0;
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      return defaultValue;
    }
    return num;
  }

  isValidId(id) {
    const num = Number(id);
    return Number.isInteger(num) && num > 0;
  }

  parseId(id) {
    return parseInt(id, 10);
  }

  async listRoles() {
    const roles = await prisma.role.findMany({
      include: {
        rolePermissions: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const rolesWithPermissions = roles.map((role) => ({
      ...role,
      permissionIds: (role.rolePermissions || []).map((rp) => rp.permissionId),
      permissionCount: (role.rolePermissions || []).length
    }));

    return rolesWithPermissions;
  }

  async getRoleById(id) {
    if (!this.isValidId(id)) {
      const error = new Error('无效的角色ID');
      error.statusCode = 400;
      error.code = 'INVALID_ID';
      throw error;
    }

    const role = await prisma.role.findUnique({
      where: { id: this.parseId(id) },
      include: {
        rolePermissions: true
      }
    });

    if (!role) {
      const error = new Error('角色不存在');
      error.statusCode = 404;
      error.code = 'ROLE_NOT_FOUND';
      throw error;
    }

    const permissionIds = (role.rolePermissions || []).map(
      (rp) => rp.permissionId
    );

    return {
      ...role,
      permissionIds
    };
  }

  async createRole(data) {
    const { name, code, description, status, permissionIds } = data;

    if (!name || !code) {
      const error = new Error('缺少必需参数');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    const existingRole = await prisma.role.findUnique({
      where: { code }
    });

    if (existingRole) {
      const error = new Error('角色编码已存在');
      error.statusCode = 400;
      error.code = 'DUPLICATE_CODE';
      throw error;
    }

    const normalizedStatus = this.normalizeStatus(status, 1);

    const role = await prisma.$transaction(async (tx) => {
      const newRole = await tx.role.create({
        data: {
          name,
          code,
          description,
          status: normalizedStatus
        }
      });

      if (permissionIds && permissionIds.length > 0) {
        for (const permissionId of permissionIds) {
          await tx.rolePermission.create({
            data: {
              roleId: newRole.id,
              permissionId: this.parseId(permissionId)
            }
          });
        }
      }

      return newRole;
    });

    return role;
  }

  async updateRole(id, data) {
    if (!this.isValidId(id)) {
      const error = new Error('无效的角色ID');
      error.statusCode = 400;
      error.code = 'INVALID_ID';
      throw error;
    }

    const { name, description, status, permissionIds } = data;

    const existingRole = await prisma.role.findUnique({
      where: { id: this.parseId(id) }
    });

    if (!existingRole) {
      const error = new Error('角色不存在');
      error.statusCode = 404;
      error.code = 'ROLE_NOT_FOUND';
      throw error;
    }

    const role = await prisma.$transaction(async (tx) => {
      const updateData = {};

      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) {
        updateData.status = this.normalizeStatus(status, existingRole.status);
      }

      const updatedRole = await tx.role.update({
        where: { id: this.parseId(id) },
        data: updateData
      });

      if (permissionIds !== undefined) {
        await tx.rolePermission.deleteMany({
          where: { roleId: this.parseId(id) }
        });

        if (permissionIds.length > 0) {
          for (const permissionId of permissionIds) {
            await tx.rolePermission.create({
              data: {
                roleId: updatedRole.id,
                permissionId: this.parseId(permissionId)
              }
            });
          }
        }
      }

      return updatedRole;
    });

    return role;
  }

  async deleteRole(id) {
    if (!this.isValidId(id)) {
      const error = new Error('无效的角色ID');
      error.statusCode = 400;
      error.code = 'INVALID_ID';
      throw error;
    }

    const roleId = this.parseId(id);

    const existingRole = await prisma.role.findUnique({
      where: { id: roleId }
    });

    if (!existingRole) {
      const error = new Error('角色不存在');
      error.statusCode = 404;
      error.code = 'ROLE_NOT_FOUND';
      throw error;
    }

    const usersWithRole = await prisma.user.count({
      where: { roleId }
    });

    if (usersWithRole > 0) {
      const error = new Error('该角色下有用户，无法删除');
      error.statusCode = 400;
      error.code = 'HAS_USERS';
      throw error;
    }

    await prisma.rolePermission.deleteMany({
      where: { roleId }
    });

    await prisma.role.delete({
      where: { id: roleId }
    });

    return null;
  }
}

module.exports = new RoleService();
