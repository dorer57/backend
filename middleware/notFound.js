import { HttpError } from '../utils/HttpError.js';

export function notFound(req, res, next) {
  if (req.originalUrl.startsWith('/api')) {
    throw new HttpError(404, `Route ${req.method} ${req.originalUrl} does not exist`);
  }

  res.status(404).sendFile('404.html', { root: 'public' });
}