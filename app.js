import express from 'express';
import { logger } from './middleware/logger.js';
import { getAll, getById, create } from './modules/storage.js';
import { validateGame } from './modules/validator.js';

const app = express();

app.use(logger);
app.use(express.json());
app.use(express.static('public'));

app.get('/api/games', async (req, res) => {
  const games = await getAll();
  const platform = req.query.platform;

  if (platform) {
    const filtered = games.filter((game) => game.platform === platform);
    return res.json(filtered);
  }

  res.json(games);
});

app.get('/api/games/:id', async (req, res) => {
  const game = await getById(req.params.id);

  if (!game) {
    return res.status(404).json({ error: `Game with id ${req.params.id} not found` });
  }

  res.json(game);
});

app.post('/api/games', async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const errorMessage = validateGame(req.body);
  if (errorMessage) {
    return res.status(400).json({ error: errorMessage });
  }

  if (req.body.achievementsPercent === undefined) {
    req.body.achievementsPercent = null;
  }
  if (req.body.coverUrl === undefined) {
    req.body.coverUrl = '';
  }

  const newGame = await create(req.body);
  res.status(201).json(newGame);
});

app.all('/api/games', (req, res) => {
  res.set('Allow', 'GET, POST');
  res.status(405).json({ error: `Method ${req.method} is not allowed for /api/games` });
});

app.all('/api/games/:id', (req, res) => {
  res.set('Allow', 'GET');
  res.status(405).json({ error: `Method ${req.method} is not allowed for /api/games/:id` });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

app.use((req, res) => {
  res.status(404).sendFile('404.html', { root: 'public' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

export default app;