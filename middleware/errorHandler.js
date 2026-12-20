import { HttpError } from '../utils/HttpError.js';

const STATUS_NAMES = {
  400: 'Bad Request',
  404: 'Not Found',
  405: 'Method Not Allowed',
  409: 'Conflict',
  500: 'Internal Server Error'
};

export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Request body must be valid JSON',
      requestId: req.requestId
    });
  }

  if (err instanceof HttpError && err.details) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.details,
      requestId: req.requestId
    });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: STATUS_NAMES[err.status],
      message: err.message,
      requestId: req.requestId
    });
  }

  console.error(`Unexpected error (request ${req.requestId}):`, err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong on the server',
    requestId: req.requestId
  });
}