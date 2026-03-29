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
      where: {
        id,
      },
      data,
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  } catch (error) {
    return null;
  }
}

export async function upsertUser(data: Prisma.UserCreateInput) {
  try {
    return await db.user.upsert({
      where: {
        email: data.email,
      },
      update: data,
      create: data,
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  } catch (error) {
    return null;
  }
}

export async function deleteUser(id: string) {
  try {
    return await db.user.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    return null;
  }
}
