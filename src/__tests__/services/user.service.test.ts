jest.mock('../../libs/prisma', () => ({
  db: {
    user: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      upsert: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock('../../generated/prisma/client', () => {
  class PrismaClientKnownRequestError extends Error {
    code: string;
    clientVersion: string;

    constructor(message: string, { code, clientVersion }: { code: string; clientVersion: string }) {
      super(message);
      this.code = code;
      this.clientVersion = clientVersion;
      Object.setPrototypeOf(this, PrismaClientKnownRequestError.prototype);
    }
  }

  return { Prisma: { PrismaClientKnownRequestError } };
});

import { db } from '../../libs/prisma';
import { Prisma } from '../../generated/prisma/client';
import {
  updateUser,
  upsertUser,
  deleteUser,
  createUser,
  createUsers,
  getAllUsers,
  getUsersByName,
  getUserByEmail,
} from '../../services/user';

const dbUser = (db as unknown as { user: { [key: string]: jest.Mock } }).user;

describe('createUser', () => {
  it('should create and return a user', async () => {
    const input = { name: 'João', email: 'joao@example.com' };
    const expected = { id: 'uuid-1', ...input };
    dbUser.create.mockResolvedValue(expected);

    const result = await createUser(input);

    expect(dbUser.create).toHaveBeenCalledWith({ data: input });
    expect(result).toEqual(expected);
  });

  it('should throw AppError 409 when email is already in use (P2002)', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint', {
      code: 'P2002',
      clientVersion: '7.0.0',
    });
    dbUser.create.mockRejectedValue(prismaError);

    await expect(createUser({ name: 'João', email: 'joao@example.com' })).rejects.toMatchObject({
      statusCode: 409,
      message: 'Email already in use.',
    });
  });

  it('should rethrow generic errors without transforming them', async () => {
    const genericError = new Error('DB connection failed');
    dbUser.create.mockRejectedValue(genericError);

    await expect(createUser({ name: 'João', email: 'joao@example.com' })).rejects.toThrow(
      'DB connection failed'
    );
  });
});

describe('createUsers', () => {
  it('should create multiple users skipping duplicates', async () => {
    const users = [
      { name: 'João', email: 'joao@example.com' },
      { name: 'Maria', email: 'maria@example.com' },
    ];
    const expected = { count: 2 };
    dbUser.createMany.mockResolvedValue(expected);

    const result = await createUsers(users);

    expect(dbUser.createMany).toHaveBeenCalledWith({ data: users, skipDuplicates: true });
    expect(result).toEqual(expected);
  });
});

describe('getAllUsers', () => {
  it('should return a paginated list of users ordered by name', async () => {
    const users = [{ id: '1', name: 'Ana', email: 'ana@example.com', posts: [] }];
    dbUser.findMany.mockResolvedValue(users);

    const result = await getAllUsers(10, 0);

    expect(dbUser.findMany).toHaveBeenCalledWith({
      select: {
        id: true,
        name: true,
        email: true,
        posts: { select: { id: true, title: true } },
      },
      orderBy: { name: 'asc' },
      take: 10,
      skip: 0,
    });
    expect(result).toEqual(users);
  });

  it('should respect take and skip parameters', async () => {
    dbUser.findMany.mockResolvedValue([]);

    await getAllUsers(5, 10);

    expect(dbUser.findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 5, skip: 10 }));
  });
});

describe('getUsersByName', () => {
  it('should return users whose name starts with the given prefix (case-insensitive)', async () => {
    const users = [{ id: '1', name: 'Ana', email: 'ana@example.com', posts: [] }];
    dbUser.findMany.mockResolvedValue(users);

    const result = await getUsersByName('An', 10, 0);

    expect(dbUser.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { startsWith: 'An', mode: 'insensitive' } },
        take: 10,
        skip: 0,
      })
    );
    expect(result).toEqual(users);
  });
});

describe('getUserByEmail', () => {
  it('should return the user when found', async () => {
    const user = { id: '1', name: 'Ana', email: 'ana@example.com' };
    dbUser.findUnique.mockResolvedValue(user);

    const result = await getUserByEmail('ana@example.com');

    expect(dbUser.findUnique).toHaveBeenCalledWith({
      where: { email: 'ana@example.com' },
      select: { id: true, name: true, email: true },
    });
    expect(result).toEqual(user);
  });

  it('should return null when user is not found', async () => {
    dbUser.findUnique.mockResolvedValue(null);

    const result = await getUserByEmail('nao@existe.com');

    expect(result).toBeNull();
  });
});

describe('updateUser', () => {
  it('should update and return the user', async () => {
    const updated = { id: '1', name: 'Novo Nome', email: 'joao@example.com' };
    dbUser.update.mockResolvedValue(updated);

    const result = await updateUser('1', { name: 'Novo Nome' });

    expect(dbUser.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: { name: 'Novo Nome' },
      select: { id: true, name: true, email: true },
    });
    expect(result).toEqual(updated);
  });

  it('should throw AppError 404 when user is not found (P2025)', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: '7.0.0',
    });
    dbUser.update.mockRejectedValue(prismaError);

    await expect(updateUser('999', { name: 'X' })).rejects.toMatchObject({
      statusCode: 404,
      message: 'User not found.',
    });
  });

  it('should rethrow generic errors without transforming them', async () => {
    dbUser.update.mockRejectedValue(new Error('DB error'));

    await expect(updateUser('1', { name: 'X' })).rejects.toThrow('DB error');
  });
});

describe('upsertUser', () => {
  it('should create the user when it does not exist', async () => {
    const input = { name: 'João', email: 'joao@example.com' };
    const expected = { id: 'uuid-1', ...input };
    dbUser.upsert.mockResolvedValue(expected);

    const result = await upsertUser(input);

    expect(dbUser.upsert).toHaveBeenCalledWith({
      where: { email: input.email },
      update: input,
      create: input,
      select: { id: true, name: true, email: true },
    });
    expect(result).toEqual(expected);
  });

  it('should update the user when it already exists', async () => {
    const input = { name: 'João Atualizado', email: 'joao@example.com' };
    const expected = { id: 'uuid-1', ...input };
    dbUser.upsert.mockResolvedValue(expected);

    const result = await upsertUser(input);

    expect(result).toEqual(expected);
  });
});

describe('deleteUser', () => {
  it('should delete and return the user record', async () => {
    const deleted = { id: '1', name: 'João', email: 'joao@example.com' };
    dbUser.delete.mockResolvedValue(deleted);

    const result = await deleteUser('1');

    expect(dbUser.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    expect(result).toEqual(deleted);
  });

  it('should throw AppError 404 when user is not found (P2025)', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: '7.0.0',
    });
    dbUser.delete.mockRejectedValue(prismaError);

    await expect(deleteUser('999')).rejects.toMatchObject({
      statusCode: 404,
      message: 'User not found.',
    });
  });

  it('should rethrow generic errors without transforming them', async () => {
    dbUser.delete.mockRejectedValue(new Error('DB error'));

    await expect(deleteUser('1')).rejects.toThrow('DB error');
  });
});
