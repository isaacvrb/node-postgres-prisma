import { db } from '../libs/prisma';
import { Prisma } from '../generated/prisma/client';
import { AppError } from '../errors/AppError';

export async function createUser(data: Prisma.UserCreateInput) {
  try {
    return await db.user.create({ data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'Email already in use.');
    }
    throw error;
  }
}

export async function createUsers(users: Prisma.UserCreateInput[]) {
  return await db.user.createMany({
    data: users,
    skipDuplicates: true,
  });
}

export async function getAllUsers(take: number, skip: number) {
  return await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      posts: {
        select: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
    take,
    skip,
  });
}

export async function getUsersByName(name: string, take: number, skip: number) {
  return await db.user.findMany({
    where: {
      name: {
        startsWith: name,
        mode: 'insensitive',
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      posts: {
        select: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
    take,
    skip,
  });
}

export async function getUserByEmail(email: string) {
  return await db.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}

export async function updateUser(id: string, data: Prisma.UserUpdateInput) {
  try {
    return await db.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new AppError(404, 'User not found.');
    }
    throw error;
  }
}

export async function upsertUser(data: Prisma.UserCreateInput) {
  return await db.user.upsert({
    where: { email: data.email },
    update: data,
    create: data,
    select: { id: true, name: true, email: true },
  });
}

export async function deleteUser(id: string) {
  try {
    return await db.user.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new AppError(404, 'User not found.');
    }
    throw error;
  }
}
