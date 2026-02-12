const { Tenant } = require('../models');
const { success, error } = require('../utils/responseHelper');

async function get(req, res, next) {
  try {
    return success(res, req.tenant);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { name, address, phone, email, settings } = req.body;
    await req.tenant.update({
      ...(name && { name }),
      ...(address !== undefined && { address }),
      ...(phone !== undefined && { phone }),
      ...(email !== undefined && { email }),
      ...(settings && { settings }),
    });
    return success(res, req.tenant);
  } catch (err) {
    next(err);
  }
}

module.exports = { get, update };
