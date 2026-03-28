import { Router } from 'express';
import { db } from '../libs/prisma';
import { createUser } from '../services/user';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.post('/user', async (req, res) => {
  const data = { name: 'Isaac', email: 'isaacbh0297@gmail.com' };

  const user = await createUser(data);

  res.status(201).json({
    success: true,
    user,
  });
});
