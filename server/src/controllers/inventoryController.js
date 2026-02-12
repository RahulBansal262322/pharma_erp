const inventoryService = require('../services/inventoryService');
const { success, error } = require('../utils/responseHelper');

async function list(req, res, next) {
  try {
    const stock = await inventoryService.getStock(req.tenantId, req.query);
    return success(res, stock);
  } catch (err) {
    next(err);
  }
}

async function lowStock(req, res, next) {
  try {
    const items = await inventoryService.getLowStock(req.tenantId);
    return success(res, items);
  } catch (err) {
    next(err);
  }
}

async function expiring(req, res, next) {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const batches = await inventoryService.getExpiringBatches(req.tenantId, days);
    return success(res, batches);
  } catch (err) {
    next(err);
  }
}

async function adjust(req, res, next) {
  try {
    const result = await inventoryService.adjustStock({
      tenantId: req.tenantId,
      ...req.body,
      userId: req.user.id,
    });
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function transfer(req, res, next) {
  try {
    const result = await inventoryService.transferStock({
      tenantId: req.tenantId,
      ...req.body,
      userId: req.user.id,
    });
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

async function movements(req, res, next) {
  try {
    const items = await inventoryService.getMovements(req.tenantId, req.query);
    return success(res, items);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, lowStock, expiring, adjust, transfer, movements };
