import { HttpError } from '../utils/HttpError.js';

export function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    res.set('Allow', allowedMethods);
    throw new HttpError(405, `Method ${req.method} is not allowed for ${req.originalUrl}`);
  };
}