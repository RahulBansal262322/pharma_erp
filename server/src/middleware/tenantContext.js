const { Tenant } = require('../models');
const { error } = require('../utils/responseHelper');

async function tenantContext(req, res, next) {
  try {
    const tenantId = req.user.tenantId;
    if (!tenantId) {
      return error(res, 'Tenant context missing', 403, 'FORBIDDEN');
    }

    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant || !tenant.is_active) {
      return error(res, 'Tenant not found or inactive', 403, 'FORBIDDEN');
    }

    req.tenantId = tenantId;
    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = tenantContext;
