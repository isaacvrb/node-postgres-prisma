import { db } from '../libs/prisma';
import { Prisma } from '../generated/prisma/client';

export async function createUser(data: Prisma.UserCreateInput) {
  try {
    return await db.user.create({
      data,
    });
  } catch (error) {
    return null;
  }
}

export async function createUsers(users: Prisma.UserCreateInput[]) {
  try {
    return await db.user.createMany({
      data: users,
      skipDuplicates: true,
    });
  } catch (error) {
    return null;
  }
}

export async function getAllUsers() {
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
    take: 10,
    orderBy: {
      createdAt: 'asc',
    },
  });
}

export async function getUsersByName(name: string) {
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
