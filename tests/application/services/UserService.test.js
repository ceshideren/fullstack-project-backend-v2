const UserService = require('../../../src/application/services/UserService');
const User = require('../../../src/domain/entities/User');

describe('UserService', () => {
  let userService;
  let mockRepo;
  let mockEventBus;

  beforeEach(() => {
    mockRepo = {
      findByUsername: jest.fn(),
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn()
    };
    mockEventBus = {
      emit: jest.fn()
    };
    userService = new UserService(mockRepo, mockEventBus);
  });

  describe('createUser', () => {
    it('should throw if user exists', async () => {
      mockRepo.findByUsername.mockResolvedValue(new User({ id: 1, username: 'test' }));
      await expect(userService.createUser({ username: 'test' })).rejects.toThrow('User already exists');
    });

    it('should create a new user', async () => {
      mockRepo.findByUsername.mockResolvedValue(null);
      mockRepo.save.mockImplementation(async (u) => {
        u.id = 1;
        return u;
      });

      const res = await userService.createUser({ username: 'newuser', password: 'pwd' });
      expect(res.id).toBe(1);
      expect(res.username).toBe('newuser');
      expect(mockEventBus.emit).toHaveBeenCalledWith('UserCreated', expect.anything());
    });
  });

  describe('getUserById', () => {
    it('should throw if not found', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(userService.getUserById(99)).rejects.toThrow('User not found');
    });

    it('should return user dto', async () => {
      mockRepo.findById.mockResolvedValue(new User({ id: 1, username: 'u1' }));
      const res = await userService.getUserById(1);
      expect(res.username).toBe('u1');
    });
  });

  describe('updateUserProfile', () => {
    it('should throw if not found', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(userService.updateUserProfile(99, 'nick')).rejects.toThrow('User not found');
    });

    it('should update user', async () => {
      const user = new User({ id: 1, nickname: 'old' });
      mockRepo.findById.mockResolvedValue(user);
      mockRepo.save.mockResolvedValue(user);

      const res = await userService.updateUserProfile(1, 'newNick', 'avatar.png');
      expect(res.nickname).toBe('newNick');
    });
  });

  describe('disableUser', () => {
    it('should disable user', async () => {
      const user = new User({ id: 1, status: 1 });
      mockRepo.findById.mockResolvedValue(user);
      mockRepo.save.mockResolvedValue(user);

      const res = await userService.disableUser(1);
      expect(res.status).toBe(0);
    });

    it('should throw if not found', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(userService.disableUser(99)).rejects.toThrow('User not found');
    });
  });

  describe('listUsers', () => {
    it('should return users and total', async () => {
      mockRepo.findAll.mockResolvedValue({
        total: 1,
        data: [new User({ id: 1, username: 'u1' })]
      });
      const res = await userService.listUsers(0, 10);
      expect(res.total).toBe(1);
      expect(res.data[0].username).toBe('u1');
    });
  });

  describe('deleteUser', () => {
    it('should call delete on repo', async () => {
      mockRepo.delete.mockResolvedValue(true);
      await userService.deleteUser(1);
      expect(mockRepo.delete).toHaveBeenCalledWith(1);
    });
  });
});