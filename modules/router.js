import { getAll, getById, create } from './storage.js';
import { sendFile } from './static.js';
import { validateGame } from './validator.js';

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return body;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  const method = req.method;

  if (method === 'GET' && pathname === '/') {
    await sendFile(res, './public/index.html', 'text/html');
    return;
  }

  if (method === 'GET' && pathname === '/style.css') {
    await sendFile(res, './public/style.css', 'text/css');
    return;
  }

  if (method === 'GET' && pathname === '/app.js') {
    await sendFile(res, './public/app.js', 'text/javascript');
    return;
  }

  if (method === 'GET' && pathname === '/api/games') {
    const games = await getAll();
    const platform = url.searchParams.get('platform');

    if (platform) {
      const filtered = games.filter((game) => game.platform === platform);
      sendJson(res, 200, filtered);
      return;
    }

    sendJson(res, 200, games);
    return;
  }

  if (method === 'POST' && pathname === '/api/games') {
    const body = await readBody(req);

    let data;
    try {
      data = JSON.parse(body);
    } catch (error) {
      sendJson(res, 400, { error: 'Request body must be valid JSON' });
      return;
    }

    if (typeof data !== 'object' || data === null) {
      sendJson(res, 400, { error: 'Request body must be a JSON object' });
      return;
    }

    const errorMessage = validateGame(data);
    if (errorMessage) {
      sendJson(res, 400, { error: errorMessage });
      return;
    }

    if (data.achievementsPercent === undefined) {
      data.achievementsPercent = null;
    }
    if (data.coverUrl === undefined) {
      data.coverUrl = '';
    }

    const newGame = await create(data);
    sendJson(res, 201, newGame);
    return;
  }

  if (pathname === '/api/games') {
    res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'GET, POST' });
    res.end(JSON.stringify({ error: `Method ${method} is not allowed for ${pathname}` }));
    return;
  }

  if (method === 'GET' && pathname.startsWith('/api/games/')) {
    const id = pathname.split('/')[3];
    const game = await getById(id);

    if (!game) {
      sendJson(res, 404, { error: `Game with id ${id} not found` });
      return;
    }

    sendJson(res, 200, game);
    return;
  }

  if (pathname.startsWith('/api/games/')) {
    res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'GET' });
    res.end(JSON.stringify({ error: `Method ${method} is not allowed for ${pathname}` }));
    return;
  }

  if (pathname.startsWith('/api')) {
    sendJson(res, 404, { error: `Route ${pathname} not found` });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 Not Found</h1><p>This page does not exist.</p>');
}