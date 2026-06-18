// routes/users.js
const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile, uploadAvatar, getDashboardStats, getAllUsers, toggleUserStatus } = require('../controllers/users');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/dashboard', protect, getDashboardStats);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', getUserProfile);
router.put('/profile', protect, updateProfile);
router.put('/avatar', protect, upload.single('avatar'), uploadAvatar);
router.put('/:id/status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
