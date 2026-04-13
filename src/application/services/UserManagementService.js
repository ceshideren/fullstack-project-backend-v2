const bcrypt = require('bcryptjs');
const prisma = require('../../infrastructure/db/prisma');

class UserManagementService {
  async getUserInfo(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { name: true } }
      }
    });

    if (!user) {
      const error = new Error('用户不存在');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    return {
      ...user,
      role: user.role?.name
    };
  }

  async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { name: true } }
      }
    });

    if (!user) {
      const error = new Error('用户不存在');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    return {
      ...user,
      role: user.role?.name
    };
  }

  async listUsers(query = {}) {
    const { keyword, status, page = 1, pageSize = 10 } = query;

    const pageNum = parseInt(page);
    const pageSizeNum = parseInt(pageSize);
    const skip = (pageNum - 1) * pageSizeNum;

    const where = {};

    if (keyword) {
      where.OR = [
        { username: { contains: keyword, mode: 'insensitive' } },
        { nickname: { contains: keyword, mode: 'insensitive' } }
      ];
    }

    if (status !== undefined && status !== '') {
      where.status = parseInt(status);
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSizeNum,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          nickname: true,
          email: true,
          phone: true,
          avatar: true,
          roleId: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          role: { select: { name: true } }
        }
      }),
      prisma.user.count({ where })
    ]);

    const formattedUsers = users.map((user) => ({
      ...user,
      role: user.role?.name
    }));

    return {
      list: formattedUsers,
      total,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        total,
        totalPages: Math.ceil(total / pageSizeNum)
      }
    };
  }

  async createUser(data) {
    const { username, nickname, email, phone, avatar, roleId, status } = data;

    if (!username || !nickname) {
      const error = new Error('缺少必需参数');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, email ? { email } : undefined].filter(Boolean)
      }
    });

    if (existingUser) {
      const error = new Error('用户名或邮箱已存在');
      error.statusCode = 400;
      error.code = 'DUPLICATE_USER';
      throw error;
    }

    const defaultPassword = '123456';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const user = await prisma.user.create({
      data: {
        username,
        nickname,
        passwordHash,
        email,
        phone,
        avatar,
        roleId,
        status: status ?? 1
      },
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return user;
  }

  async updateUser(id, data) {
    const { nickname, email, phone, avatar, roleId, status } = data;

    const existingUser = await prisma.user.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingUser) {
      const error = new Error('用户不存在');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const updateData = {};

    if (nickname !== undefined) updateData.nickname = nickname;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (roleId !== undefined) updateData.roleId = roleId;
    if (status !== undefined) updateData.status = status;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        username: true,
        nickname: true,
        email: true,
        phone: true,
        avatar: true,
        roleId: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return user;
  }

  async deleteUser(id, currentUserId) {
    const userId = parseInt(id);

    if (userId === currentUserId) {
      const error = new Error('不能删除当前登录用户');
      error.statusCode = 400;
      error.code = 'CANNOT_DELETE_SELF';
      throw error;
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      const error = new Error('用户不存在');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    return null;
  }

  async changePassword(userId, oldPassword, newPassword, confirmPassword) {
    if (!oldPassword || !newPassword || !confirmPassword) {
      const error = new Error('缺少必需参数');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    if (newPassword !== confirmPassword) {
      const error = new Error('两次输入的新密码不一致');
      error.statusCode = 400;
      error.code = 'PASSWORD_MISMATCH';
      throw error;
    }

    if (newPassword.length < 8) {
      const error = new Error('新密码长度至少8位');
      error.statusCode = 400;
      error.code = 'PASSWORD_TOO_SHORT';
      throw error;
    }

    if (
      !/[a-z]/.test(newPassword) ||
      !/[A-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      const error = new Error('新密码必须包含大小写字母和数字');
      error.statusCode = 400;
      error.code = 'PASSWORD_WEAK';
      throw error;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      const error = new Error('用户不存在');
      error.statusCode = 404;
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);

    if (!isOldPasswordValid) {
      const error = new Error('旧密码错误');
      error.statusCode = 400;
      error.code = 'INVALID_OLD_PASSWORD';
      throw error;
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash }
    });

    return null;
  }
}

module.exports = new UserManagementService();
