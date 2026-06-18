const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  addReview, getTrendingProducts, getFeaturedProducts, getMyListings
} = require('../controllers/products');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/trending', getTrendingProducts);
router.get('/featured', getFeaturedProducts);
router.get('/my-listings', protect, getMyListings);
router.get('/', optionalAuth, getProducts);
router.get('/:id', optionalAuth, getProduct);
router.post('/', protect, upload.array('images', 5), createProduct);
router.put('/:id', protect, upload.array('newImages', 5), updateProduct);
router.delete('/:id', protect, deleteProduct);
router.post('/:id/reviews', protect, addReview);

module.exports = router;
