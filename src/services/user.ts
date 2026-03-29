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
