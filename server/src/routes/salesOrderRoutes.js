const express = require('express');
const router = express.Router();
const salesOrderController = require('../controllers/salesOrderController');
const authorize = require('../middleware/authorize');

router.get('/', salesOrderController.list);
router.post('/', authorize('admin', 'manager', 'sales_rep'), salesOrderController.create);
router.get('/:id', salesOrderController.getById);
router.put('/:id', authorize('admin', 'manager', 'sales_rep'), salesOrderController.update);
router.patch('/:id/submit', authorize('admin', 'manager', 'sales_rep'), salesOrderController.submit);
router.patch('/:id/approve', authorize('admin', 'manager'), salesOrderController.approve);
router.patch('/:id/process', authorize('admin', 'warehouse_staff'), salesOrderController.process);
router.patch('/:id/dispatch', authorize('admin', 'warehouse_staff'), salesOrderController.dispatch);
router.patch('/:id/deliver', authorize('admin', 'manager', 'sales_rep'), salesOrderController.deliver);
router.patch('/:id/cancel', authorize('admin', 'manager'), salesOrderController.cancel);

module.exports = router;
