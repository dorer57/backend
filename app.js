import express from 'express';
import gamesRouter from './routes/games.routes.js';
import { requestId } from './middleware/requestId.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());
app.use(express.static('public'));

app.use('/api/games', gamesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;