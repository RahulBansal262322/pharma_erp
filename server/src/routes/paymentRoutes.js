const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authorize = require('../middleware/authorize');

router.get('/', authorize('admin', 'manager'), paymentController.list);
router.post('/', authorize('admin', 'manager'), paymentController.create);
router.get('/:id', authorize('admin', 'manager'), paymentController.getById);

module.exports = router;
