const mongoose = require('mongoose');

// Message Schema
const messageSchema = new mongoose.Schema({
  conversation: { type: String, required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [1000, 'Message cannot exceed 1000 characters'],
  },
  isRead: { type: Boolean, default: false },
  messageType: { type: String, enum: ['text', 'offer', 'system'], default: 'text' },
  offerAmount: { type: Number },
}, { timestamps: true });

messageSchema.index({ conversation: 1, createdAt: -1 });

// Notification Schema
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['message', 'product_sold', 'wishlist_price_drop', 'new_review', 'system', 'offer'],
    required: true,
  },
  isRead: { type: Boolean, default: false },
  link: { type: String, default: '' },
  relatedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  relatedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Wishlist Schema
const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  priceAtSave: { type: Number },
}, { timestamps: true });

wishlistSchema.index({ user: 1, product: 1 }, { unique: true });

// Report Schema
const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportedProduct: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  reportedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['spam', 'scam', 'inappropriate', 'misleading', 'other'],
    required: true,
  },
  description: { type: String, required: true, maxlength: 500 },
  status: { type: String, enum: ['pending', 'reviewed', 'resolved', 'dismissed'], default: 'pending' },
  adminNote: { type: String, default: '' },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const Wishlist = mongoose.model('Wishlist', wishlistSchema);
const Report = mongoose.model('Report', reportSchema);

module.exports = { Message, Notification, Wishlist, Report };
