const UserRepository = require('../../domain/repositories/UserRepository');
const User = require('../../domain/entities/User');
const prisma = require('../db/prisma');

class PrismaUserRepository extends UserRepository {
  async save(user) {
    const data = {
      username: user.username,
      nickname: user.nickname,
      passwordHash: user.passwordHash,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      roleId: user.roleId,
      status: user.status,
      lastLoginAt: user.lastLoginAt
    };

    if (user.id) {
      const updated = await prisma.user.update({
        where: { id: user.id },
        data
      });
      return this._mapToDomain(updated);
    } else {
      const created = await prisma.user.create({ data });
      return this._mapToDomain(created);
    }
  }

  async findById(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return this._mapToDomain(user);
  }

  async findByUsername(username) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return null;
    return this._mapToDomain(user);
  }

  async delete(id) {
    await prisma.user.delete({ where: { id } });
  }

  async findAll(skip = 0, take = 10) {
    const [total, users] = await Promise.all([
      prisma.user.count(),
      prisma.user.findMany({ skip, take })
    ]);
    return {
      total,
      data: users.map(u => this._mapToDomain(u))
    };
  }

  _mapToDomain(model) {
    return new User(model);
  }
}

module.exports = PrismaUserRepository;
