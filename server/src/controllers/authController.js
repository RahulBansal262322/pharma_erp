const authService = require('../services/authService');
const { User, Tenant } = require('../models');
const { success, error } = require('../utils/responseHelper');

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return success(res, result, 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return error(res, 'Refresh token required', 400, 'VALIDATION_ERROR');
    }
    const result = await authService.refreshToken(refreshToken);
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'email', 'first_name', 'last_name', 'role', 'is_active', 'last_login_at', 'created_at'],
      include: [{ model: Tenant, attributes: ['id', 'name', 'slug'] }],
    });
    if (!user) {
      return error(res, 'User not found', 404, 'NOT_FOUND');
    }
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return error(res, 'User not found', 404, 'NOT_FOUND');
    }
    const { first_name, last_name, email } = req.body;
    await user.update({
      ...(first_name && { first_name }),
      ...(last_name && { last_name }),
      ...(email && { email }),
    });
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    await authService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
    return success(res, { message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, getMe, updateMe, changePassword };
