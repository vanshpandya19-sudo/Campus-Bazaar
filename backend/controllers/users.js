const User = require('../models/User');
const Product = require('../models/Product');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

// @desc    Get user profile (public)
// @route   GET /api/users/:id
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name avatar college department year bio rating ratingCount totalSales isSellerVerified isVerified createdAt location socialLinks'
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const listings = await Product.find({ seller: req.params.id, status: 'active' })
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({ success: true, user, listings });
  } catch (err) {
    next(err);
  }
};

// @desc    Update profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, college, department, year, phone, bio, location, socialLinks } = req.body;
    const updateData = { name, college, department, year, phone, bio, location };
    if (socialLinks) updateData.socialLinks = socialLinks;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Profile updated!', user });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload avatar
// @route   PUT /api/users/avatar
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image.' });
    }

    const user = await User.findById(req.user._id);

    // Delete old avatar from Cloudinary
    if (user.avatar?.public_id) {
      await deleteFromCloudinary(user.avatar.public_id);
    }

    const result = await uploadToCloudinary(req.file, 'campusbazaar/avatars');
    user.avatar = { public_id: result.public_id, url: result.secure_url };
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'Avatar updated!', avatar: user.avatar });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/users/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [activeListings, soldListings, totalViews] = await Promise.all([
      Product.countDocuments({ seller: req.user._id, status: 'active' }),
      Product.countDocuments({ seller: req.user._id, status: 'sold' }),
      Product.aggregate([
        { $match: { seller: req.user._id } },
        { $group: { _id: null, total: { $sum: '$views' } } },
      ]),
    ]);

    const recentListings = await Product.find({ seller: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        activeListings,
        soldListings,
        totalViews: totalViews[0]?.total || 0,
        totalSales: req.user.totalSales,
        rating: req.user.rating,
        ratingCount: req.user.ratingCount,
      },
      recentListings,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({ success: true, users, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    next(err);
  }
};

// @desc    Deactivate/activate user (admin)
// @route   PUT /api/users/:id/status
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user });
  } catch (err) {
    next(err);
  }
};
