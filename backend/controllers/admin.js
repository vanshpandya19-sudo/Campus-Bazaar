const User = require('../models/User');
const Product = require('../models/Product');
const { Report, Notification } = require('../models/index');

// =================== ADMIN ===================

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
exports.getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProducts, activeListings, soldProducts, recentUsers, recentProducts, pendingReports] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Product.countDocuments(),
      Product.countDocuments({ status: 'active' }),
      Product.countDocuments({ status: 'sold' }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email avatar createdAt'),
      Product.find().sort({ createdAt: -1 }).limit(5).populate('seller', 'name'),
      Report.countDocuments({ status: 'pending' }),
    ]);

    // Category breakdown
    const categoryStats = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // User growth (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    const newProducts = await Product.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        activeListings,
        soldProducts,
        pendingReports,
        newUsers,
        newProducts,
      },
      categoryStats,
      recentUsers,
      recentProducts,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Feature/unfeature a product
// @route   PUT /api/admin/products/:id/feature
exports.toggleFeature = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    product.isFeatured = !product.isFeatured;
    await product.save({ validateBeforeSave: false });

    res.json({ success: true, message: `Product ${product.isFeatured ? 'featured' : 'unfeatured'}.` });
  } catch (err) {
    next(err);
  }
};

// @desc    Send system notification to all users
// @route   POST /api/admin/notify
exports.sendSystemNotification = async (req, res, next) => {
  try {
    const { title, message } = req.body;
    const users = await User.find({ isActive: true }).select('_id');

    const notifications = users.map(user => ({
      user: user._id,
      title,
      message,
      type: 'system',
    }));

    await Notification.insertMany(notifications);

    res.json({ success: true, message: `Notification sent to ${users.length} users.` });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify seller
// @route   PUT /api/admin/users/:id/verify-seller
exports.verifySellerBadge = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.isSellerVerified = !user.isSellerVerified;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: `Seller verification ${user.isSellerVerified ? 'granted' : 'revoked'}.` });
  } catch (err) {
    next(err);
  }
};

// =================== REPORTS ===================

// @desc    Create report
// @route   POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { reportedProduct, reportedUser, type, description } = req.body;

    const report = await Report.create({
      reporter: req.user._id,
      reportedProduct: reportedProduct || undefined,
      reportedUser: reportedUser || undefined,
      type,
      description,
    });

    res.status(201).json({ success: true, message: 'Report submitted. Our team will review it.', report });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all reports (admin)
// @route   GET /api/reports
exports.getReports = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('reporter', 'name email avatar')
        .populate('reportedProduct', 'title images')
        .populate('reportedUser', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Report.countDocuments(query),
    ]);

    res.json({ success: true, reports, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    next(err);
  }
};

// @desc    Update report status (admin)
// @route   PUT /api/reports/:id
exports.updateReport = async (req, res, next) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { ...req.body, resolvedBy: req.user._id },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });

    res.json({ success: true, message: 'Report updated.', report });
  } catch (err) {
    next(err);
  }
};
