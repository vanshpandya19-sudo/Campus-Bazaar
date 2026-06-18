const { Wishlist, Notification } = require('../models/index');
const Product = require('../models/Product');

// =================== WISHLIST ===================

// @desc    Get wishlist
// @route   GET /api/wishlist
exports.getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id })
      .populate({
        path: 'product',
        populate: { path: 'seller', select: 'name avatar isSellerVerified' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, wishlist: items });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle wishlist
// @route   POST /api/wishlist/:productId
exports.toggleWishlist = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const existing = await Wishlist.findOne({ user: req.user._id, product: req.params.productId });

    if (existing) {
      await existing.deleteOne();
      product.wishlistCount = Math.max(0, product.wishlistCount - 1);
      await product.save({ validateBeforeSave: false });
      return res.json({ success: true, message: 'Removed from wishlist.', isWishlisted: false });
    }

    await Wishlist.create({ user: req.user._id, product: req.params.productId, priceAtSave: product.price });
    product.wishlistCount += 1;
    await product.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'Added to wishlist!', isWishlisted: true });
  } catch (err) {
    next(err);
  }
};

// @desc    Check if product is wishlisted
// @route   GET /api/wishlist/check/:productId
exports.checkWishlist = async (req, res, next) => {
  try {
    const item = await Wishlist.findOne({ user: req.user._id, product: req.params.productId });
    res.json({ success: true, isWishlisted: !!item });
  } catch (err) {
    next(err);
  }
};

// =================== NOTIFICATIONS ===================

// @desc    Get notifications
// @route   GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('relatedUser', 'name avatar')
      .populate('relatedProduct', 'title images');

    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });

    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/notifications/read-all
exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
exports.markRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true }
    );
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    next(err);
  }
};
