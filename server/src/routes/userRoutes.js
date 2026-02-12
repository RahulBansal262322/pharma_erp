const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authorize = require('../middleware/authorize');

router.get('/', authorize('admin', 'manager'), userController.list);
router.post('/', authorize('admin'), userController.create);
router.get('/:id', authorize('admin', 'manager'), userController.getById);
router.put('/:id', authorize('admin'), userController.update);
router.patch('/:id/deactivate', authorize('admin'), userController.deactivate);

module.exports = router;
