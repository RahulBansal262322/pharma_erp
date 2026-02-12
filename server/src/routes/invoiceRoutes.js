const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const authorize = require('../middleware/authorize');

router.get('/', authorize('admin', 'manager', 'sales_rep'), invoiceController.list);
router.post('/', authorize('admin', 'manager'), invoiceController.create);
router.post('/from-order/:orderId', authorize('admin', 'manager'), invoiceController.createFromOrder);
router.get('/:id', authorize('admin', 'manager', 'sales_rep'), invoiceController.getById);
router.put('/:id', authorize('admin', 'manager'), invoiceController.update);
router.patch('/:id/send', authorize('admin', 'manager'), invoiceController.send);
router.patch('/:id/cancel', authorize('admin'), invoiceController.cancel);

module.exports = router;
