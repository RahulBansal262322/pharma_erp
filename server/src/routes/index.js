const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const tenantContext = require('../middleware/tenantContext');

// Public routes (no auth)
router.use('/auth', require('./authRoutes'));

// Protected routes (auth + tenant context)
router.use(authenticate);
router.use(tenantContext);

router.use('/tenant', require('./tenantRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/products', require('./productRoutes'));
router.use('/customers', require('./customerRoutes'));
router.use('/suppliers', require('./supplierRoutes'));
router.use('/warehouses', require('./warehouseRoutes'));
router.use('/inventory', require('./inventoryRoutes'));
router.use('/sales-orders', require('./salesOrderRoutes'));
router.use('/purchase-orders', require('./purchaseOrderRoutes'));
router.use('/invoices', require('./invoiceRoutes'));
router.use('/payments', require('./paymentRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));

module.exports = router;
