const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  avatar: { type: String },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  originalPrice: { type: Number, default: 0 },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Books', 'Electronics', 'Laptops', 'Mobiles', 'Notes', 'Furniture',
           'Hostel Essentials', 'Cycles', 'Sports Equipment', 'Stationery', 'Others'],
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
  },
  listingType: {
    type: String,
    required: true,
    enum: ['sell', 'rent', 'exchange', 'donate'],
    default: 'sell',
  },
  images: [{
    public_id: { type: String },
    url: { type: String, required: true },
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  college: { type: String, default: '' },
  location: { type: String, default: '' },
  tags: [{ type: String, trim: true }],
  status: {
    type: String,
    enum: ['active', 'sold', 'reserved', 'inactive'],
    default: 'active',
  },
  isNegotiable: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  wishlistCount: { type: Number, default: 0 },
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  aiGenerated: {
    description: { type: Boolean, default: false },
    title: { type: Boolean, default: false },
    priceSuggested: { type: Boolean, default: false },
  },
  rentDuration: { type: String, default: '' },
  exchangeFor: { type: String, default: '' },
}, { timestamps: true });

// Indexes for search and filtering
productSchema.index({ title: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ seller: 1, status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ college: 1 });

// Calculate average rating before save
productSchema.methods.calculateAverageRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.reviewCount = 0;
  } else {
    this.rating = this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length;
    this.reviewCount = this.reviews.length;
  }
};

module.exports = mongoose.model('Product', productSchema);
