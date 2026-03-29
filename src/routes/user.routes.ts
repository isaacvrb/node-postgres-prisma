import { Router } from 'express';
import {
  getUsers,
  createUser,
  createUsers,
  updateUser,
  upsertUser,
  deleteUser,
  getUserByEmail,
} from '../controllers/user.controller';

export const userRouter = Router();

userRouter.post('/', createUser);
userRouter.post('/batch', createUsers);
userRouter.get('/', getUsers);
userRouter.get('/:email', getUserByEmail);
userRouter.put('/:id', updateUser);
userRouter.patch('/', upsertUser);
userRouter.delete('/:id', deleteUser);
