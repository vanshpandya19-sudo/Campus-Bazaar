const express = require('express');
const router = express.Router();
const { createReport, getReports, updateReport } = require('../controllers/admin');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createReport);
router.get('/', protect, authorize('admin'), getReports);
router.put('/:id', protect, authorize('admin'), updateReport);

module.exports = router;
