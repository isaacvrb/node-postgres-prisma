import { db } from '../libs/prisma';

interface CreateUserInput {
  name: string;
  email: string;
}

export function createUser(data: CreateUserInput) {
  const user = db.user.create({
    data: {
      name: data.name,
      email: data.email,
    },
  });

  return user;
}
