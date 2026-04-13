const User = require('../../domain/entities/User');
const UserCreatedEvent = require('../../domain/events/UserCreatedEvent');
const UserDTO = require('../dtos/UserDTO');
const bcrypt = require('bcryptjs');

class UserService {
  constructor(userRepository, eventBus) {
    this.userRepository = userRepository;
    this.eventBus = eventBus; // simple event emitter for demo
  }

  async createUser(data) {
    const existing = await this.userRepository.findByUsername(data.username);
    if (existing) {
      throw new Error('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = new User({
      username: data.username,
      nickname: data.nickname,
      passwordHash,
      email: data.email,
      phone: data.phone,
      roleId: data.roleId,
      status: 1
    });

    const savedUser = await this.userRepository.save(user);

    const event = new UserCreatedEvent(savedUser);
    if (this.eventBus) {
      this.eventBus.emit('UserCreated', event);
    }

    return UserDTO.fromDomain(savedUser);
  }

  async getUserById(id) {
    const user = await this.userRepository.findById(Number(id));
    if (!user) throw new Error('User not found');
    return UserDTO.fromDomain(user);
  }

  async updateUserProfile(id, nickname, avatar) {
    const user = await this.userRepository.findById(Number(id));
    if (!user) throw new Error('User not found');

    user.updateProfile(nickname, avatar);
    const updatedUser = await this.userRepository.save(user);

    return UserDTO.fromDomain(updatedUser);
  }

  async disableUser(id) {
    const user = await this.userRepository.findById(Number(id));
    if (!user) throw new Error('User not found');

    user.disable();
    const updatedUser = await this.userRepository.save(user);

    return UserDTO.fromDomain(updatedUser);
  }

  async listUsers(skip = 0, take = 10) {
    const { total, data } = await this.userRepository.findAll(Number(skip), Number(take));
    return {
      total,
      data: data.map(u => UserDTO.fromDomain(u))
    };
  }

  async deleteUser(id) {
    await this.userRepository.delete(Number(id));
    return true;
  }
}

module.exports = UserService;
