const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { success, error } = require('../utils/responseHelper');
const { getPagination, getPaginationData } = require('../utils/paginationHelper');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await User.findAndCountAll({
      where: { tenant_id: req.tenantId },
      attributes: { exclude: ['password_hash'] },
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });
    return success(res, rows, 200, getPaginationData(count, page, limit));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, tenant_id: req.tenantId },
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) return error(res, 'User not found', 404, 'NOT_FOUND');
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { email, password, first_name, last_name, role } = req.body;
    const existing = await User.findOne({ where: { tenant_id: req.tenantId, email } });
    if (existing) return error(res, 'Email already exists in this organization', 409, 'CONFLICT');

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      tenant_id: req.tenantId,
      email,
      password_hash: passwordHash,
      first_name,
      last_name,
      role,
    });

    const { password_hash, ...userData } = user.toJSON();
    return success(res, userData, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const user = await User.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!user) return error(res, 'User not found', 404, 'NOT_FOUND');

    const { first_name, last_name, email, role } = req.body;
    await user.update({
      ...(first_name && { first_name }),
      ...(last_name && { last_name }),
      ...(email && { email }),
      ...(role && { role }),
    });

    const { password_hash, ...userData } = user.toJSON();
    return success(res, userData);
  } catch (err) {
    next(err);
  }
}

async function deactivate(req, res, next) {
  try {
    const user = await User.findOne({ where: { id: req.params.id, tenant_id: req.tenantId } });
    if (!user) return error(res, 'User not found', 404, 'NOT_FOUND');
    if (user.id === req.user.id) return error(res, 'Cannot deactivate yourself', 400, 'BUSINESS_RULE_ERROR');

    await user.update({ is_active: false });
    return success(res, { message: 'User deactivated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, deactivate };
