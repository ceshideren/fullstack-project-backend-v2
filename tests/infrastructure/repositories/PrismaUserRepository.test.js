const PrismaUserRepository = require('../../../src/infrastructure/repositories/PrismaUserRepository');
const prisma = require('../../../src/infrastructure/db/prisma');
const User = require('../../../src/domain/entities/User');

jest.mock('../../../src/infrastructure/db/prisma', () => ({
  user: {
    create: jest.fn(),
    update: jest.fn(),
    findUnique: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    findMany: jest.fn()
  }
}));

describe('PrismaUserRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new PrismaUserRepository();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('save should create when id is not present', async () => {
    prisma.user.create.mockResolvedValue({ id: 1, username: 'test' });
    const user = new User({ username: 'test' });
    const res = await repo.save(user);
    expect(res.id).toBe(1);
    expect(prisma.user.create).toHaveBeenCalled();
  });

  it('save should update when id is present', async () => {
    prisma.user.update.mockResolvedValue({ id: 1, username: 'test' });
    const user = new User({ id: 1, username: 'test' });
    const res = await repo.save(user);
    expect(res.id).toBe(1);
    expect(prisma.user.update).toHaveBeenCalled();
  });

  it('findById should return user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, username: 'test' });
    const res = await repo.findById(1);
    expect(res.id).toBe(1);
  });

  it('findById should return null if not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    const res = await repo.findById(1);
    expect(res).toBeNull();
  });

  it('findByUsername should return user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, username: 'test' });
    const res = await repo.findByUsername('test');
    expect(res.username).toBe('test');
  });

  it('findByUsername should return null if not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    const res = await repo.findByUsername('test');
    expect(res).toBeNull();
  });

  it('delete should call prisma delete', async () => {
    prisma.user.delete.mockResolvedValue(true);
    await repo.delete(1);
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('findAll should return total and data', async () => {
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([{ id: 1, username: 'test' }]);
    const res = await repo.findAll(0, 10);
    expect(res.total).toBe(1);
    expect(res.data.length).toBe(1);
  });
});