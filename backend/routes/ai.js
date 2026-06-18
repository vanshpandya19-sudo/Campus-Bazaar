const express = require('express');
const router = express.Router();
const { generateDescription, generateTitle, suggestPrice, detectScam, chatbot, getSellingTips, getRecommendations } = require('../controllers/ai');
const { protect } = require('../middleware/auth');

router.post('/generate-description', protect, generateDescription);
router.post('/generate-title', protect, generateTitle);
router.post('/suggest-price', protect, suggestPrice);
router.post('/detect-scam', protect, detectScam);
router.post('/chat', protect, chatbot);
router.post('/selling-tips', protect, getSellingTips);
router.post('/recommendations', protect, getRecommendations);

module.exports = router;
