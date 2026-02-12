const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Tenant, User, Warehouse, Category, sequelize } = require('../models');
const env = require('../config/environment');
const auditService = require('./auditService');

function generateToken(user) {
  return jwt.sign(
    { sub: user.id, tenantId: user.tenant_id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, tenantId: user.tenant_id },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

async function register({ tenantName, tenantSlug, adminEmail, adminPassword, adminFirstName, adminLastName }) {
  const transaction = await sequelize.transaction();
  try {
    const existingTenant = await Tenant.findOne({ where: { slug: tenantSlug }, transaction });
    if (existingTenant) {
      throw Object.assign(new Error('Tenant slug already exists'), { statusCode: 409, code: 'CONFLICT' });
    }

    const tenant = await Tenant.create({
      name: tenantName,
      slug: tenantSlug,
    }, { transaction });

    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const user = await User.create({
      tenant_id: tenant.id,
      email: adminEmail,
      password_hash: passwordHash,
      first_name: adminFirstName,
      last_name: adminLastName,
      role: 'admin',
    }, { transaction });

    // Create default warehouse
    await Warehouse.create({
      tenant_id: tenant.id,
      name: 'Main Warehouse',
      code: 'MAIN',
    }, { transaction });

    // Create default categories
    const defaultCategories = ['General', 'Tablets', 'Capsules', 'Syrups', 'Injectables', 'Ointments', 'Drops'];
    for (const catName of defaultCategories) {
      await Category.create({
        tenant_id: tenant.id,
        name: catName,
      }, { transaction });
    }

    await auditService.log({
      tenantId: tenant.id,
      userId: user.id,
      action: 'CREATE',
      entityType: 'tenant',
      entityId: tenant.id,
      changes: { tenantName, tenantSlug },
      transaction,
    });

    await transaction.commit();

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        tenantId: tenant.id,
        tenantName: tenant.name,
      },
    };
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function login({ email, password, tenantSlug }) {
  const tenant = await Tenant.findOne({ where: { slug: tenantSlug } });
  if (!tenant || !tenant.is_active) {
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401, code: 'UNAUTHORIZED' });
  }

  const user = await User.findOne({ where: { tenant_id: tenant.id, email } });
  if (!user || !user.is_active) {
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401, code: 'UNAUTHORIZED' });
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401, code: 'UNAUTHORIZED' });
  }

  await user.update({ last_login_at: new Date() });

  await auditService.log({
    tenantId: tenant.id,
    userId: user.id,
    action: 'LOGIN',
    entityType: 'user',
    entityId: user.id,
  });

  const token = generateToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    token,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      tenantId: tenant.id,
      tenantName: tenant.name,
    },
  };
}

async function refreshToken(oldRefreshToken) {
  try {
    const decoded = jwt.verify(oldRefreshToken, env.jwtRefreshSecret);
    const user = await User.findByPk(decoded.sub, { include: [Tenant] });
    if (!user || !user.is_active) {
      throw new Error('User not found');
    }
    const token = generateToken(user);
    const newRefreshToken = generateRefreshToken(user);
    return { token, refreshToken: newRefreshToken };
  } catch {
    throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401, code: 'UNAUTHORIZED' });
  }
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), { statusCode: 404, code: 'NOT_FOUND' });
  }

  const isValid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isValid) {
    throw Object.assign(new Error('Current password is incorrect'), { statusCode: 400, code: 'VALIDATION_ERROR' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await user.update({ password_hash: passwordHash });
}

module.exports = { register, login, refreshToken, changePassword };
