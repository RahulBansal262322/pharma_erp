const dashboardService = require('../services/dashboardService');
const inventoryService = require('../services/inventoryService');
const { success } = require('../utils/responseHelper');

async function summary(req, res, next) {
  try {
    const data = await dashboardService.getSummary(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function revenueChart(req, res, next) {
  try {
    const data = await dashboardService.getRevenueChart(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function topProducts(req, res, next) {
  try {
    const data = await dashboardService.getTopProducts(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function topCustomers(req, res, next) {
  try {
    const data = await dashboardService.getTopCustomers(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function expiryAlerts(req, res, next) {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await inventoryService.getExpiringBatches(req.tenantId, days);
    return success(res, data);
  } catch (err) { next(err); }
}

async function lowStockAlerts(req, res, next) {
  try {
    const data = await inventoryService.getLowStock(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function recentOrders(req, res, next) {
  try {
    const data = await dashboardService.getRecentOrders(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

async function pendingApprovals(req, res, next) {
  try {
    const data = await dashboardService.getPendingApprovals(req.tenantId);
    return success(res, data);
  } catch (err) { next(err); }
}

module.exports = { summary, revenueChart, topProducts, topCustomers, expiryAlerts, lowStockAlerts, recentOrders, pendingApprovals };
