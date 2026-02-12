const { AuditLog } = require('../models');

async function log({ tenantId, userId, action, entityType, entityId, changes, ipAddress, transaction }) {
  return AuditLog.create({
    tenant_id: tenantId,
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    changes,
    ip_address: ipAddress,
  }, { transaction });
}

module.exports = { log };
