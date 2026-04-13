const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../../src/infrastructure/db/prisma', () => {
  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    role: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    permission: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    menu: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    rolePermission: {
      create: jest.fn(),
      deleteMany: jest.fn(),
    },
  };

  prismaMock.$transaction = jest.fn(async (fn) => fn(prismaMock));

  return prismaMock;
});

jest.mock('../../src/infrastructure/config', () => ({
  jwtSecret: 'test-secret',
  port: 3000,
}));

const app = require('../../src/api');
const prisma = require('../../src/infrastructure/db/prisma');
const config = require('../../src/infrastructure/config');

describe('Auth Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUser = {
        id: 1,
        username: 'admin',
        nickname: 'Administrator',
        passwordHash: await bcrypt.hash('password123', 10),
        email: 'admin@example.com',
        avatar: null,
        roleId: 1,
        status: 1,
        role: { name: 'Admin' },
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('登录成功');
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.username).toBe('admin');
    });

    it('should return 400 if username or password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin' });

      expect(res.status).toBe(400);
    });

    it('should return 401 if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'nonexistent', password: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('用户名或密码错误');
    });

    it('should return 401 if password is incorrect', async () => {
      const mockUser = {
        id: 1,
        username: 'admin',
        passwordHash: await bcrypt.hash('correctpassword', 10),
        status: 1,
        role: { name: 'Admin' },
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'wrongpassword' });

      expect(res.status).toBe(401);
    });

    it('should return 403 if account is disabled', async () => {
      const mockUser = {
        id: 1,
        username: 'admin',
        passwordHash: await bcrypt.hash('password123', 10),
        status: 0,
        role: { name: 'Admin' },
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'password123' });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe('账号已被禁用');
    });
  });
});

describe('User Routes', () => {
  let token;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign(
      { userId: 1, username: 'admin', roleId: 1 },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
  });

  describe('GET /api/users/info', () => {
    it('should return user info', async () => {
      const mockUser = {
        id: 1,
        username: 'admin',
        nickname: 'Administrator',
        email: 'admin@example.com',
        phone: null,
        avatar: null,
        roleId: 1,
        status: 1,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        role: { name: 'Admin' },
      };

      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app)
        .get('/api/users/info')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('获取成功');
      expect(res.body.data.username).toBe('admin');
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/users/info');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/users/list', () => {
    it('should return paginated user list', async () => {
      const mockUsers = [
        {
          id: 1,
          username: 'admin',
          nickname: 'Admin',
          role: { name: 'Admin' },
        },
      ];

      prisma.user.findMany.mockResolvedValue(mockUsers);
      prisma.user.count.mockResolvedValue(1);

      const res = await request(app)
        .get('/api/users/list')
        .query({ page: 1, pageSize: 10 })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.list).toHaveLength(1);
      expect(res.body.data.pagination.total).toBe(1);
    });

    it('should filter users by keyword', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      const res = await request(app)
        .get('/api/users/list')
        .query({ keyword: 'admin' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.any(Array),
          }),
        })
      );
    });
  });
});

describe('Menu Routes', () => {
  let token;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign(
      { userId: 1, username: 'admin', roleId: 1 },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
  });

  describe('POST /api/menus/list', () => {
    it('should return menu tree', async () => {
      const mockMenus = [
        { id: 1, name: 'Dashboard', parentId: null, sort: 1 },
        { id: 2, name: 'Settings', parentId: null, sort: 2 },
      ];

      prisma.menu.findMany.mockResolvedValue(mockMenus);

      const res = await request(app)
        .post('/api/menus/list')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('获取成功');
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe('POST /api/menus', () => {
    it('should create a menu', async () => {
      const mockMenu = {
        id: 1,
        name: 'New Menu',
        path: '/new',
        sort: 0,
        status: 1,
      };

      prisma.menu.create.mockResolvedValue(mockMenu);

      const res = await request(app)
        .post('/api/menus')
        .send({ name: 'New Menu', path: '/new' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('创建成功');
    });

    it('should return 400 if name is missing', async () => {
      const res = await request(app)
        .post('/api/menus')
        .send({ path: '/new' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('菜单名称不能为空');
    });
  });
});

describe('Role Routes', () => {
  let token;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign(
      { userId: 1, username: 'admin', roleId: 1 },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
  });

  describe('POST /api/roles/list', () => {
    it('should return role list', async () => {
      const mockRoles = [
        { id: 1, name: 'Admin', code: 'admin', rolePermissions: [] },
        { id: 2, name: 'User', code: 'user', rolePermissions: [] },
      ];

      prisma.role.findMany.mockResolvedValue(mockRoles);

      const res = await request(app)
        .post('/api/roles/list')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('获取成功');
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe('POST /api/roles', () => {
    it('should create a role', async () => {
      const mockRole = {
        id: 1,
        name: 'New Role',
        code: 'new_role',
        status: 1,
      };

      prisma.role.findUnique.mockResolvedValue(null);
      prisma.role.create.mockResolvedValue(mockRole);

      const res = await request(app)
        .post('/api/roles')
        .send({ name: 'New Role', code: 'new_role' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('创建成功');
    });

    it('should return 400 if role code exists', async () => {
      prisma.role.findUnique.mockResolvedValue({ id: 1, code: 'existing' });

      const res = await request(app)
        .post('/api/roles')
        .send({ name: 'New Role', code: 'existing' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('角色编码已存在');
    });
  });
});

describe('Permission Routes', () => {
  let token;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign(
      { userId: 1, username: 'admin', roleId: 1 },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
  });

  describe('GET /api/permissions/list', () => {
    it('should return permission list', async () => {
      const mockPermissions = [
        { id: 1, name: 'View', code: 'view' },
        { id: 2, name: 'Edit', code: 'edit' },
      ];

      prisma.permission.findMany.mockResolvedValue(mockPermissions);

      const res = await request(app)
        .get('/api/permissions/list')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('获取成功');
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe('POST /api/permissions', () => {
    it('should create a permission', async () => {
      const mockPermission = {
        id: 1,
        name: 'New Permission',
        code: 'new_permission',
      };

      prisma.permission.findUnique.mockResolvedValue(null);
      prisma.permission.create.mockResolvedValue(mockPermission);

      const res = await request(app)
        .post('/api/permissions')
        .send({ name: 'New Permission', code: 'new_permission' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('创建成功');
    });

    it('should return 400 if permission code exists', async () => {
      prisma.permission.findUnique.mockResolvedValue({ id: 1, code: 'existing' });

      const res = await request(app)
        .post('/api/permissions')
        .send({ name: 'New Permission', code: 'existing' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('权限编码已存在');
    });
  });
});
