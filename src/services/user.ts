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
