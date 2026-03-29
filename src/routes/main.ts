import { Router } from 'express';
import {
  updateUser,
  upsertUser,
  createUser,
  createUsers,
  deleteUser,
  getAllUsers,
  getUserByEmail,
  getUsersByName,
} from '../services/user';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.post('/user', async (req, res) => {
  const { name, email } = req.body as { name: string; email: string };

  if (!name || !email) {
    return res.status(400).json({
      error: 'Name and email are required.',
      user: null,
    });
  }

  const user = await createUser({
    name,
    email,
    posts: {
      create: {
        title: 'Post de teste',
        content: 'Conteúdo do post de teste',
      },
    },
  });

  if (!user) {
    return res.status(500).json({
      error: 'E-mail already exists or an error occurred while creating the user.',
    });
  }

  res.status(201).json({
    error: null,
    user,
  });
});

mainRouter.post('/users', async (req, res) => {
  const { users } = req.body as { users: { name: string; email: string }[] };

  if (!users || !Array.isArray(users) || users.length === 0) {
    return res.status(400).json({
      error: 'Users array is required.',
      results: null,
    });
  }

  const results = await createUsers(users);

  if (!results) {
    return res.status(500).json({
      error: 'An error occurred while creating the users.',
    });
  }

  res.status(201).json({
    error: null,
    results,
  });
});

mainRouter.get('/users', async (req, res) => {
  const { name, page, pageSize } = req.query as { name?: string; page?: string; pageSize?: string };

  let users = [];
  let take = 10;
  let currentPage = 1;

  if (pageSize && parseInt(pageSize)) {
    take = parseInt(pageSize);
  }

  if (page && parseInt(page)) {
    currentPage = parseInt(page);
  }

  const skip = (currentPage - 1) * take;

  if (name) {
    users = await getUsersByName(name, take, skip);
  } else {
    users = await getAllUsers(take, skip);
  }

  res.json({
    error: null,
    users,
  });
});

mainRouter.get('/users/:email', async (req, res) => {
  const { email } = req.params;

  const user = await getUserByEmail(email);

  if (!user) {
    return res.status(200).json({
      error: 'User not found.',
      user: null,
    });
  }

  res.json({
    error: null,
    user,
  });
});

mainRouter.put('/user/:id', async (req, res) => {
  const { id } = req.params;

  const user = await updateUser(id, {
    role: 'ADMIN',
  });

  if (!user) {
    return res.status(500).json({
      error: 'An error occurred while updating the user.',
      user: null,
    });
  }

  res.json({
    error: null,
    user,
  });
});

mainRouter.patch('/users', async (req, res) => {
  const { name, email } = req.body as { name: string; email: string };

  if (!name || !email) {
    return res.status(400).json({
      error: 'Name and email are required.',
      user: null,
    });
  }

  const user = await upsertUser({
    name,
    email,
  });

  if (!user) {
    return res.status(500).json({
      error: 'An error occurred while upserting the user.',
      user: null,
    });
  }

  res.json({
    error: null,
    user,
  });
});

mainRouter.delete('/user/:id', async (req, res) => {
  const { id } = req.params;

  const user = await deleteUser(id);

  if (!user) {
    return res.status(500).json({
      error: 'An error occurred while deleting the user.',
      user: null,
    });
  }

  res.json({
    error: null,
    user,
  });
});
