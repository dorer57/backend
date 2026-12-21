import { PLATFORMS } from '../utils/checkGame.js';
import { HttpError } from '../utils/HttpError.js';

const SORT_FIELDS = ['title', 'releaseYear', 'hoursPlayed'];
const ORDERS = ['asc', 'desc'];
const MAX_LIMIT = 50;

function isPositiveInteger(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1;
}

export function validateQuery(req, res, next) {
  const query = req.query;
  const details = [];

  if (query.platform !== undefined && !PLATFORMS.includes(query.platform)) {
    details.push({ field: 'platform', message: `Platform must be one of: ${PLATFORMS.join(', ')}` });
  }

  if (query.search !== undefined && typeof query.search !== 'string') {
    details.push({ field: 'search', message: 'Search must be a single text value' });
  }

  if (query.sort !== undefined && !SORT_FIELDS.includes(query.sort)) {
    details.push({ field: 'sort', message: `Sort must be one of: ${SORT_FIELDS.join(', ')}` });
  }

  if (query.order !== undefined && !ORDERS.includes(query.order)) {
    details.push({ field: 'order', message: 'Order must be asc or desc' });
  }

  if (query.page !== undefined && !isPositiveInteger(query.page)) {
    details.push({ field: 'page', message: 'Page must be a whole number, 1 or more' });
  }

  if (query.limit !== undefined) {
    if (!isPositiveInteger(query.limit) || Number(query.limit) > MAX_LIMIT) {
      details.push({ field: 'limit', message: `Limit must be a whole number from 1 to ${MAX_LIMIT}` });
    }
  }

  if (details.length > 0) {
    throw new HttpError(400, 'Validation failed', details);
  }

  next();
}