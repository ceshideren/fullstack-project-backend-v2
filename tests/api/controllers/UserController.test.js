const request = require('supertest');
const express = require('express');
const UserController = require('../../../src/api/controllers/UserController');
const requestLogger = require('../../../src/api/middlewares/requestLogger');
const errorHandler = require('../../../src/api/middlewares/errorHandler');

jest.mock('../../../src/application/services/UserService', () => {
  return jest.fn().mockImplementation(() => {
    return {
      createUser: jest.fn().mockResolvedValue({ id: 1, username: 'test' }),
      getUserById: jest.fn().mockResolvedValue({ id: 1, username: 'test' }),
      listUsers: jest.fn().mockResolvedValue({ total: 1, data: [{ id: 1, username: 'test' }] }),
      updateUserProfile: jest.fn().mockResolvedValue({ id: 1, nickname: 'newNick' }),
      disableUser: jest.fn().mockResolvedValue({ id: 1, status: 0 }),
      deleteUser: jest.fn().mockResolvedValue(true)
    };
  });
});

const app = express();
app.use(express.json());
app.use(requestLogger);

app.post('/users', UserController.createUser);
app.get('/users/:id', UserController.getUser);
app.get('/users', UserController.listUsers);
app.put('/users/:id', UserController.updateUser);
app.patch('/users/:id/disable', UserController.disableUser);
app.delete('/users/:id', UserController.deleteUser);

app.use(errorHandler);

describe('UserController', () => {
  it('POST /users should return 201', async () => {
    const res = await request(app).post('/users').send({ username: 'test', password: 'pwd' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(1);
    expect(res.body.traceId).toBeDefined();
  });

  it('GET /users/:id should return 200', async () => {
    const res = await request(app).get('/users/1');
    expect(res.status).toBe(200);
    expect(res.body.data.username).toBe('test');
  });

  it('GET /users should return 200', async () => {
    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(1);
  });

  it('PUT /users/:id should return 200', async () => {
    const res = await request(app).put('/users/1').send({ nickname: 'newNick' });
    expect(res.status).toBe(200);
    expect(res.body.data.nickname).toBe('newNick');
  });

  it('PATCH /users/:id/disable should return 200', async () => {
    const res = await request(app).patch('/users/1/disable');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(0);
  });

  it('DELETE /users/:id should return 200', async () => {
    const res = await request(app).delete('/users/1');
    expect(res.status).toBe(200);
  });
});