import { appendFile } from 'node:fs/promises';

export function logger(req, res, next) {
  const start = Date.now();
  const time = new Date().toISOString();

  res.on('finish', async () => {
    const duration = Date.now() - start;
    const line = `[${time}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

    console.log(line);
    await appendFile('./logs/requests.log', line + '\n');
  });

  next();
}