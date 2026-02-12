const express = require('express');
const router = express.Router();
const purchaseOrderController = require('../controllers/purchaseOrderController');
const authorize = require('../middleware/authorize');

router.get('/', purchaseOrderController.list);
router.post('/', authorize('admin', 'manager'), purchaseOrderController.create);
router.get('/:id', purchaseOrderController.getById);
router.put('/:id', authorize('admin', 'manager'), purchaseOrderController.update);
router.patch('/:id/submit', authorize('admin', 'manager'), purchaseOrderController.submit);
router.patch('/:id/approve', authorize('admin'), purchaseOrderController.approve);
router.patch('/:id/mark-ordered', authorize('admin', 'manager'), purchaseOrderController.markOrdered);
router.post('/:id/receive', authorize('admin', 'manager', 'warehouse_staff'), purchaseOrderController.receive);
router.patch('/:id/cancel', authorize('admin'), purchaseOrderController.cancel);

module.exports = router;
