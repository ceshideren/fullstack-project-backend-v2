const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../infrastructure/db/prisma');
const config = require('../../infrastructure/config');

class AuthService {
  async login(username, password) {
    if (!username || !password) {
      const error = new Error('用户名或密码不能为空');
      error.statusCode = 400;
      error.code = 'VALIDATION_ERROR';
      throw error;
    }

    const user = await prisma.user.findUnique({
      where: { username },
      include: { role: true }
    });

    if (!user) {
      const error = new Error('用户名或密码错误');
      error.statusCode = 401;
      error.code = 'AUTH_FAILED';
      throw error;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      const error = new Error('用户名或密码错误');
      error.statusCode = 401;
      error.code = 'AUTH_FAILED';
      throw error;
    }

    if (user.status === 0) {
      const error = new Error('账号已被禁用');
      error.statusCode = 403;
      error.code = 'ACCOUNT_DISABLED';
      throw error;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const token = jwt.sign(
      { userId: user.id, username: user.username, roleId: user.roleId },
      config.jwtSecret,
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        email: user.email,
        avatar: user.avatar,
        roleId: user.roleId,
        roleName: user.role?.name
      }
    };
  }
}

module.exports = new AuthService();
