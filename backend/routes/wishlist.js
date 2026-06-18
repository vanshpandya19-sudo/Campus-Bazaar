const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist, checkWishlist } = require('../controllers/wishlist');
const { protect } = require('../middleware/auth');

router.get('/', protect, getWishlist);
router.get('/check/:productId', protect, checkWishlist);
router.post('/:productId', protect, toggleWishlist);

module.exports = router;
