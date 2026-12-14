import http from 'node:http';
import { mkdir } from 'node:fs/promises';
import { handleRequest } from './modules/router.js';
import { logRequest } from './modules/logger.js';

const PORT = process.env.PORT || 3000;

await mkdir('./logs', { recursive: true });

const server = http.createServer(async (req, res) => {
  logRequest(req, res);

  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});