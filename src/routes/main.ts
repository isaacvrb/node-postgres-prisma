import { Router } from 'express';
import { createUser } from '../services/user';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.post('/user', async (req, res) => {
  const user = await createUser({
    name: 'Teste 1',
    email: 'isaacvrb@gmail.com',
    role: 'ADMIN',
    status: false,
  });

  if (user) {
    res.status(201).json({
      success: true,
      user,
    });
  } else {
    res.status(500).json({
      success: false,
      message: 'E-mail already exists or an error occurred while creating the user.',
    });
  }
});
