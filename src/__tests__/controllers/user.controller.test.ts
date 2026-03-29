jest.mock('../../services/user');
jest.mock('../../libs/prisma', () => ({ db: {} }));
jest.mock('../../generated/prisma/client', () => ({
  Prisma: {},
  PrismaClient: jest.fn(),
}));

import request from 'supertest';
import * as UserService from '../../services/user';
import { app } from '../../app';
import { Request, Response } from 'express';
import { deleteUser as deleteUserController } from '../../controllers/user.controller';

const mockService = UserService as jest.Mocked<typeof UserService>;

function makeMockRes() {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('POST /users', () => {
  it('should create a user and return 201', async () => {
    const user = { id: 'uuid-1', name: 'João', email: 'joao@example.com' };
    mockService.createUser.mockResolvedValue(user as any);

    const res = await request(app).post('/users').send({ name: 'João', email: 'joao@example.com' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ user });
  });

  it('should return 400 when name is not provided', async () => {
    const res = await request(app).post('/users').send({ email: 'joao@example.com' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name and email are required.' });
  });

  it('should return 400 when email is not provided', async () => {
    const res = await request(app).post('/users').send({ name: 'João' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name and email are required.' });
  });

  it('should return 400 when body is empty', async () => {
    const res = await request(app).post('/users').send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name and email are required.' });
  });
});

describe('POST /users/batch', () => {
  it('should create multiple users and return 201', async () => {
    const results = { count: 2 };
    mockService.createUsers.mockResolvedValue(results as any);

    const res = await request(app)
      .post('/users/batch')
      .send({
        users: [
          { name: 'A', email: 'a@x.com' },
          { name: 'B', email: 'b@x.com' },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ results });
  });

  it('should return 400 when users is not provided', async () => {
    const res = await request(app).post('/users/batch').send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Users array is required.' });
  });

  it('should return 400 when users is not an array', async () => {
    const res = await request(app).post('/users/batch').send({ users: 'invalido' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Users array is required.' });
  });

  it('should return 400 when users is an empty array', async () => {
    const res = await request(app).post('/users/batch').send({ users: [] });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Users array is required.' });
  });
});

describe('GET /users', () => {
  it('should return user list with default pagination (page=1, pageSize=10)', async () => {
    const users = [{ id: '1', name: 'Ana', email: 'ana@x.com', posts: [] }];
    mockService.getAllUsers.mockResolvedValue(users as any);

    const res = await request(app).get('/users');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ users, page: 1, pageSize: 10 });
    expect(mockService.getAllUsers).toHaveBeenCalledWith(10, 0);
  });

  it('should filter by name when query "name" is provided', async () => {
    const users = [{ id: '1', name: 'Ana', email: 'ana@x.com', posts: [] }];
    mockService.getUsersByName.mockResolvedValue(users as any);

    const res = await request(app).get('/users?name=An');

    expect(res.status).toBe(200);
    expect(mockService.getUsersByName).toHaveBeenCalledWith('An', 10, 0);
    expect(res.body.users).toEqual(users);
  });

  it('should apply custom pagination', async () => {
    mockService.getAllUsers.mockResolvedValue([]);

    const res = await request(app).get('/users?page=3&pageSize=5');

    expect(res.status).toBe(200);
    expect(res.body.page).toBe(3);
    expect(res.body.pageSize).toBe(5);
    expect(mockService.getAllUsers).toHaveBeenCalledWith(5, 10);
  });

  it('should ignore invalid page and pageSize and use default values', async () => {
    mockService.getAllUsers.mockResolvedValue([]);

    await request(app).get('/users?page=0&pageSize=-1');

    expect(mockService.getAllUsers).toHaveBeenCalledWith(10, 0);
  });
});

describe('GET /users/:email', () => {
  it('should return the user when found', async () => {
    const user = { id: '1', name: 'João', email: 'joao@example.com' };
    mockService.getUserByEmail.mockResolvedValue(user as any);

    const res = await request(app).get('/users/joao@example.com');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user });
  });

  it('should return 404 when user is not found', async () => {
    mockService.getUserByEmail.mockResolvedValue(null);

    const res = await request(app).get('/users/nao@existe.com');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'User not found.' });
  });
});

describe('PUT /users/:id', () => {
  it('should update and return the user', async () => {
    const user = { id: '1', name: 'Novo Nome', email: 'joao@example.com' };
    mockService.updateUser.mockResolvedValue(user as any);

    const res = await request(app).put('/users/1').send({ name: 'Novo Nome' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user });
    expect(mockService.updateUser).toHaveBeenCalledWith('1', { name: 'Novo Nome' });
  });

  it('should return 400 when body is empty', async () => {
    const res = await request(app).put('/users/1').send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Request body must not be empty.' });
  });
});

describe('PATCH /users', () => {
  it('should create or update the user and return 200', async () => {
    const user = { id: '1', name: 'João', email: 'joao@example.com' };
    mockService.upsertUser.mockResolvedValue(user as any);

    const res = await request(app).patch('/users').send({ name: 'João', email: 'joao@example.com' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user });
    expect(mockService.upsertUser).toHaveBeenCalledWith({ name: 'João', email: 'joao@example.com' });
  });

  it('should return 400 when name is not provided', async () => {
    const res = await request(app).patch('/users').send({ email: 'joao@example.com' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name and email are required.' });
  });

  it('should return 400 when email is not provided', async () => {
    const res = await request(app).patch('/users').send({ name: 'João' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name and email are required.' });
  });
});

describe('deleteUser (controller)', () => {
  it('should call the service and return status 204', async () => {
    mockService.deleteUser.mockResolvedValue(undefined as any);

    const req = { params: { id: 'user-id-1' } } as unknown as Request;
    const res = makeMockRes();

    await deleteUserController(req, res);

    expect(mockService.deleteUser).toHaveBeenCalledWith('user-id-1');
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });
});
