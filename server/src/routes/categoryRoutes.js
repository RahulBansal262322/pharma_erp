const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authorize = require('../middleware/authorize');

router.get('/', categoryController.list);
router.post('/', authorize('admin', 'manager'), categoryController.create);
router.put('/:id', authorize('admin', 'manager'), categoryController.update);
router.delete('/:id', authorize('admin'), categoryController.remove);

module.exports = router;
