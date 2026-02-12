function success(res, data, statusCode = 200, pagination = null) {
  const response = { success: true, data };
  if (pagination) {
    response.pagination = pagination;
  }
  return res.status(statusCode).json(response);
}

function error(res, message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
  const response = {
    success: false,
    error: { code, message },
  };
  if (details) {
    response.error.details = details;
  }
  return res.status(statusCode).json(response);
}

module.exports = { success, error };
