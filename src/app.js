import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import roomRoutes from './routes/room.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { httpLogger } from './config/logger.js';

dotenv.config();

const app = express();

app.set('etag', false);
app.use(helmet());
app.use(
  cors({
    origin: '*'
  })
);
app.use(httpLogger);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/ping', (req, res) => res.status(200).json({ status: 'ok', message: 'pong' }));

// Only parse JSON for routes that expect a body
app.use(express.json());
app.use('/room', roomRoutes);

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

app.use(errorHandler);

export default app;
