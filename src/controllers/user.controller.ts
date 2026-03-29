import { Prisma } from '../generated/prisma/client';
import { AppError } from '../errors/AppError';
import { Request, Response } from 'express';
import * as UserService from '../services/user';

export async function createUser(req: Request, res: Response): Promise<void> {
  const { name, email } = req.body as { name: string; email: string };

  if (!name || !email) {
    throw new AppError(400, 'Name and email are required.');
  }

  console.log('Creating user with name:', name, 'and email:', email);

  const user = await UserService.createUser({
    name,
    email,
    posts: {
      create: {
        title: 'Post de teste',
        content: 'Conteúdo do post de teste',
      },
    },
  });

  res.status(201).json({ user });
}

export async function createUsers(req: Request, res: Response): Promise<void> {
  const { users } = req.body as { users: { name: string; email: string }[] };

  if (!users || !Array.isArray(users) || users.length === 0) {
    throw new AppError(400, 'Users array is required.');
  }

  const results = await UserService.createUsers(users);

  res.status(201).json({ results });
}

export async function getUsers(req: Request, res: Response): Promise<void> {
  const { name, page, pageSize } = req.query as {
    name?: string;
    page?: string;
    pageSize?: string;
  };

  let take = 10;
  if (pageSize && parseInt(pageSize) > 0) {
    take = parseInt(pageSize);
  }

  let currentPage = 1;
  if (page && parseInt(page) > 0) {
    currentPage = parseInt(page);
  }

  const skip = (currentPage - 1) * take;

  let users;
  if (name) {
    users = await UserService.getUsersByName(name, take, skip);
  } else {
    users = await UserService.getAllUsers(take, skip);
  }

  res.json({ users, page: currentPage, pageSize: take });
}

export async function getUserByEmail(req: Request, res: Response): Promise<void> {
  const email = req.params['email'] as string;

  const user = await UserService.getUserByEmail(email);

  if (!user) {
    throw new AppError(404, 'User not found.');
  }

  res.json({ user });
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const id = req.params['id'] as string;
  const data = req.body as Prisma.UserUpdateInput;

  if (!data || Object.keys(data).length === 0) {
    throw new AppError(400, 'Request body must not be empty.');
  }

  const user = await UserService.updateUser(id, data);

  res.json({ user });
}

export async function upsertUser(req: Request, res: Response): Promise<void> {
  const { name, email } = req.body as { name: string; email: string };

  if (!name || !email) {
    throw new AppError(400, 'Name and email are required.');
  }

  const user = await UserService.upsertUser({ name, email });

  res.json({ user });
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const id = req.params['id'] as string;

  await UserService.deleteUser(id);

  res.status(204).send();
}
