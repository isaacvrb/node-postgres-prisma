import { Router } from 'express';
import { db } from '../libs/prisma';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
  res.json({ pong: false });
});

mainRouter.get('/test', async (req, res) => {
  return res.json({ test: true });
});
