const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const authorize = require('../middleware/authorize');

router.get('/', authorize('admin'), tenantController.get);
router.put('/', authorize('admin'), tenantController.update);

module.exports = router;
