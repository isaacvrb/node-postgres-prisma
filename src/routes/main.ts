import { Router } from 'express';
import { createUser, createUsers, getAllUsers } from '../services/user';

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

  if (user) {
    res.status(201).json({
      error: null,
      user,
    });
  } else {
    res.status(500).json({
      error: 'E-mail already exists or an error occurred while creating the user.',
    });
  }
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

  if (results) {
    res.status(201).json({
      error: null,
      results,
    });
  } else {
    res.status(500).json({
      error: 'An error occurred while creating the users.',
    });
  }
});

mainRouter.get('/users', async (req, res) => {
  const users = await getAllUsers();
  res.json(users);
});
