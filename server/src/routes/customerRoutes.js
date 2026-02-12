const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authorize = require('../middleware/authorize');

router.get('/', customerController.list);
router.post('/', authorize('admin', 'manager', 'sales_rep'), customerController.create);
router.get('/:id', customerController.getById);
router.put('/:id', authorize('admin', 'manager', 'sales_rep'), customerController.update);
router.delete('/:id', authorize('admin'), customerController.remove);
router.get('/:id/orders', customerController.getOrders);
router.get('/:id/invoices', customerController.getInvoices);

module.exports = router;
