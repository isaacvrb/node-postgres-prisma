import { Router } from 'express';
import { db } from '../libs/prisma';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.post('/user', async (req, res) => {
  const user = await db.user.create({
    data: {
      name: 'Isaac',
      email: 'isaacbh0297@gmail.com',
    },
  });

  res.status(201).json({
    success: true,
    user,
  });
});
