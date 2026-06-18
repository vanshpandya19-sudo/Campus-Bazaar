const express = require('express');
const router = express.Router();

const CATEGORIES = [
  { name: 'Books', icon: '📚', color: '#6366f1' },
  { name: 'Electronics', icon: '⚡', color: '#8b5cf6' },
  { name: 'Laptops', icon: '💻', color: '#06b6d4' },
  { name: 'Mobiles', icon: '📱', color: '#10b981' },
  { name: 'Notes', icon: '📝', color: '#f59e0b' },
  { name: 'Furniture', icon: '🪑', color: '#ef4444' },
  { name: 'Hostel Essentials', icon: '🏠', color: '#ec4899' },
  { name: 'Cycles', icon: '🚲', color: '#84cc16' },
  { name: 'Sports Equipment', icon: '⚽', color: '#f97316' },
  { name: 'Stationery', icon: '✏️', color: '#14b8a6' },
  { name: 'Others', icon: '📦', color: '#6b7280' },
];

router.get('/', (req, res) => {
  res.json({ success: true, categories: CATEGORIES });
});

module.exports = router;
