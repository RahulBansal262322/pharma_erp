const { error } = require('../utils/responseHelper');

function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  if (err.name === 'SequelizeValidationError') {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return error(res, 'Validation failed', 400, 'VALIDATION_ERROR', details);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return error(res, 'Duplicate entry', 409, 'CONFLICT', details);
  }

  if (err.name === 'JsonWebTokenError') {
    return error(res, 'Invalid token', 401, 'UNAUTHORIZED');
  }

  if (err.name === 'TokenExpiredError') {
    return error(res, 'Token expired', 401, 'UNAUTHORIZED');
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  return error(res, err.message || 'Internal server error', statusCode, code);
}

module.exports = errorHandler;
