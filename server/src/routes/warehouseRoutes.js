const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');
const authorize = require('../middleware/authorize');

router.get('/', warehouseController.list);
router.post('/', authorize('admin'), warehouseController.create);
router.put('/:id', authorize('admin'), warehouseController.update);
router.get('/:id/locations', warehouseController.listLocations);
router.post('/:id/locations', authorize('admin', 'warehouse_staff'), warehouseController.createLocation);
router.put('/:id/locations/:locId', authorize('admin', 'warehouse_staff'), warehouseController.updateLocation);

module.exports = router;
