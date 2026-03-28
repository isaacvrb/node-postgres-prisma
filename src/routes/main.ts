import { Router } from 'express';
import { db } from '../libs/prisma';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: true });
});

mainRouter.get('/teste', async (req, res) => {
  res.json({ teste: 'ok' });
});
