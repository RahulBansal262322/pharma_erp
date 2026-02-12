const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const authorize = require('../middleware/authorize');

router.get('/', supplierController.list);
router.post('/', authorize('admin', 'manager'), supplierController.create);
router.get('/:id', supplierController.getById);
router.put('/:id', authorize('admin', 'manager'), supplierController.update);
router.delete('/:id', authorize('admin'), supplierController.remove);
router.get('/:id/purchase-orders', supplierController.getPurchaseOrders);

module.exports = router;
