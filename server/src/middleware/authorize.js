const { error } = require('../utils/responseHelper');

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return error(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }
    if (!roles.includes(req.user.role)) {
      return error(res, 'Insufficient permissions', 403, 'FORBIDDEN');
    }
    next();
  };
}

module.exports = authorize;
