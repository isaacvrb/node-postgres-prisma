import cors from 'cors';
import helmet from 'helmet';
import express, { urlencoded } from 'express';
import { router } from './routes';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';
import 'dotenv/config';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(urlencoded({ extended: true }));
app.disable('x-powered-by');
app.use(express.json());

app.use(router);

app.use(notFound);
app.use(errorHandler);
