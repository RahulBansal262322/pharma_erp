const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const authorize = require('../middleware/authorize');

router.get('/', inventoryController.list);
router.get('/low-stock', inventoryController.lowStock);
router.get('/expiring', inventoryController.expiring);
router.post('/adjust', authorize('admin', 'manager', 'warehouse_staff'), inventoryController.adjust);
router.post('/transfer', authorize('admin', 'warehouse_staff'), inventoryController.transfer);
router.get('/movements', authorize('admin', 'manager'), inventoryController.movements);

module.exports = router;
