const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authorize = require('../middleware/authorize');

router.get('/', productController.list);
router.post('/', authorize('admin', 'manager'), productController.create);
router.get('/:id', productController.getById);
router.put('/:id', authorize('admin', 'manager'), productController.update);
router.delete('/:id', authorize('admin'), productController.remove);
router.get('/:id/batches', productController.listBatches);
router.post('/:id/batches', authorize('admin', 'manager', 'warehouse_staff'), productController.createBatch);
router.put('/:id/batches/:batchId', authorize('admin', 'manager', 'warehouse_staff'), productController.updateBatch);

module.exports = router;
