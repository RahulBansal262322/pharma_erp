const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authorize = require('../middleware/authorize');

router.get('/summary', dashboardController.summary);
router.get('/revenue-chart', authorize('admin', 'manager'), dashboardController.revenueChart);
router.get('/top-products', authorize('admin', 'manager'), dashboardController.topProducts);
router.get('/top-customers', authorize('admin', 'manager'), dashboardController.topCustomers);
router.get('/expiry-alerts', dashboardController.expiryAlerts);
router.get('/low-stock-alerts', dashboardController.lowStockAlerts);
router.get('/recent-orders', dashboardController.recentOrders);
router.get('/pending-approvals', authorize('admin', 'manager'), dashboardController.pendingApprovals);

module.exports = router;
