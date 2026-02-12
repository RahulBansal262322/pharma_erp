const jwt = require('jsonwebtoken');
const env = require('../config/environment');
const { error } = require('../utils/responseHelper');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Authentication required', 401, 'UNAUTHORIZED');
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: decoded.sub,
      tenantId: decoded.tenantId,
      role: decoded.role,
      email: decoded.email,
    };
    next();
  } catch (err) {
    return error(res, 'Invalid or expired token', 401, 'UNAUTHORIZED');
  }
}

module.exports = authenticate;
