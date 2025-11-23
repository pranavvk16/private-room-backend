import logger from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const isJsonParseError = err instanceof SyntaxError && err.type === 'entity.parse.failed';
  const statusCode = isJsonParseError
    ? 400
    : err instanceof AppError && err.statusCode
      ? err.statusCode
      : 500;
  const message = isJsonParseError ? 'Invalid JSON payload' : err.message || 'Internal Server Error';

  logger.error({
    msg: 'Unhandled error',
    path: req.originalUrl,
    method: req.method,
    ip: req.ip,
    statusCode,
    error: message
  });

  res.status(statusCode).json({
    status: 'error',
    message
  });
};
