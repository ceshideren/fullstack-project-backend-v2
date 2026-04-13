const UserService = require('../../application/services/UserService');
const PrismaUserRepository = require('../../infrastructure/repositories/PrismaUserRepository');

// Dependency Injection could be better, but we do manual for demo
const userRepository = new PrismaUserRepository();
const userService = new UserService(userRepository, null);

class UserController {
  static async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({ success: true, data: user, traceId: req.traceId });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }

  static async getUser(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      res.status(200).json({ success: true, data: user, traceId: req.traceId });
    } catch (err) {
      err.statusCode = 404;
      next(err);
    }
  }

  static async listUsers(req, res, next) {
    try {
      const { skip = 0, take = 10 } = req.query;
      const result = await userService.listUsers(skip, take);
      res.status(200).json({ success: true, data: result, traceId: req.traceId });
    } catch (err) {
      next(err);
    }
  }

  static async updateUser(req, res, next) {
    try {
      const { nickname, avatar } = req.body;
      const user = await userService.updateUserProfile(req.params.id, nickname, avatar);
      res.status(200).json({ success: true, data: user, traceId: req.traceId });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }

  static async disableUser(req, res, next) {
    try {
      const user = await userService.disableUser(req.params.id);
      res.status(200).json({ success: true, data: user, traceId: req.traceId });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      await userService.deleteUser(req.params.id);
      res.status(200).json({ success: true, data: null, traceId: req.traceId });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }
}

module.exports = UserController;
