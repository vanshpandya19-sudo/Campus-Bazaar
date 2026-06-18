const Product = require('../models/Product');
const { Notification, Wishlist } = require('../models/index');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

// @desc    Get all products with filters, search, pagination
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search, category, condition, listingType, minPrice, maxPrice,
      sort = '-createdAt', page = 1, limit = 12, college, status = 'active',
    } = req.query;

    const query = { status };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = category;
    if (condition) query.condition = condition;
    if (listingType) query.listingType = listingType;
    if (college) query.college = { $regex: college, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sortOptions = {
      '-createdAt': { createdAt: -1 },
      'createdAt': { createdAt: 1 },
      '-price': { price: -1 },
      'price': { price: 1 },
      '-rating': { rating: -1 },
      '-views': { views: -1 },
    };

    const products = await Product.find(query)
      .populate('seller', 'name avatar college isSellerVerified rating')
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
        hasMore: skip + products.length < total,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name avatar college isSellerVerified rating ratingCount totalSales createdAt phone');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Increment views
    product.views += 1;
    await product.save({ validateBeforeSave: false });

    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// @desc    Create product
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const {
      title, description, price, originalPrice, category, condition,
      listingType, tags, isNegotiable, rentDuration, exchangeFor, college, location,
    } = req.body;

    // Upload images to Cloudinary
    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file, 'campusbazaar/products');
        images.push({ public_id: result.public_id, url: result.secure_url });
      }
    }

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one image is required.' });
    }

    const product = await Product.create({
      title,
      description,
      price: Number(price),
      originalPrice: Number(originalPrice) || 0,
      category,
      condition,
      listingType,
      images,
      seller: req.user._id,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
      isNegotiable: isNegotiable === 'true',
      rentDuration,
      exchangeFor,
      college: college || req.user.college,
      location: location || req.user.location,
    });

    await product.populate('seller', 'name avatar college isSellerVerified');

    res.status(201).json({ success: true, message: 'Product listed successfully!', product });
  } catch (err) {
    next(err);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this product.' });
    }

    const updates = req.body;

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file, 'campusbazaar/products');
        newImages.push({ public_id: result.public_id, url: result.secure_url });
      }
      updates.images = [...(product.images || []), ...newImages];
    }

    // Handle deleted images
    if (req.body.deletedImages) {
      const deletedIds = Array.isArray(req.body.deletedImages)
        ? req.body.deletedImages
        : [req.body.deletedImages];
      for (const publicId of deletedIds) {
        await deleteFromCloudinary(publicId);
      }
      updates.images = (updates.images || product.images).filter(
        img => !deletedIds.includes(img.public_id)
      );
    }

    product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('seller', 'name avatar college isSellerVerified');

    res.json({ success: true, message: 'Product updated successfully!', product });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product.' });
    }

    // Delete images from Cloudinary
    for (const image of product.images) {
      await deleteFromCloudinary(image.public_id);
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// @desc    Add review
// @route   POST /api/products/:id/reviews
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const alreadyReviewed = product.reviews.find(
      r => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
    }

    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      avatar: req.user.avatar?.url,
      rating: Number(rating),
      comment,
    });

    product.calculateAverageRating();
    await product.save();

    res.status(201).json({ success: true, message: 'Review added!', product });
  } catch (err) {
    next(err);
  }
};

// @desc    Get trending products
// @route   GET /api/products/trending
exports.getTrendingProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'active' })
      .sort({ views: -1, wishlistCount: -1, createdAt: -1 })
      .limit(8)
      .populate('seller', 'name avatar college isSellerVerified')
      .lean();
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'active', isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('seller', 'name avatar college isSellerVerified')
      .lean();
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user's products
// @route   GET /api/products/my-listings
exports.getMyListings = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};
