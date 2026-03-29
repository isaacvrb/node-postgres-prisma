import { Router } from 'express';
import { createUser, createUsers, getAllUsers, getUserByEmail, getUsersByName } from '../services/user';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.post('/user', async (req, res) => {
  const user = await createUser({
    name: 'Teste',
    email: 'teste@gmail.com',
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
  const results = await createUsers([
    {
      name: 'Teste 2',
      email: 'teste2@gmail.com',
    },
    {
      name: 'Teste 3',
      email: 'teste3@gmail.com',
    },
    {
      name: 'Teste',
      email: 'teste3@gmail.com',
    },
  ]);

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
  const { name } = req.query as { name?: string };

  let users = [];

  if (name) {
    users = await getUsersByName(name);
  } else {
    users = await getAllUsers();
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
