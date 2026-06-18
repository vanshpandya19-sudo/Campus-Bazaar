const express = require('express');
const router = express.Router();
const { getAdminStats, toggleFeature, sendSystemNotification, verifySellerBadge } = require('../controllers/admin');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', getAdminStats);
router.put('/products/:id/feature', toggleFeature);
router.post('/notify', sendSystemNotification);
router.put('/users/:id/verify-seller', verifySellerBadge);

module.exports = router;
