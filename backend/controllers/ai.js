const { GoogleGenerativeAI } = require('@google/generative-ai');

const MODEL_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash-latest',
  'gemini-1.5-flash',
  'gemini-pro',
];

let cachedModelName = null;

const getGemini = async () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured');
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  // Once we find a working model, reuse it for the rest of the process lifetime
  if (cachedModelName) {
    return genAI.getGenerativeModel({ model: cachedModelName });
  }

  let lastError;
  for (const candidate of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: candidate });
      // Cheap probe call to confirm this model actually works for this key
      await model.generateContent('test');
      cachedModelName = candidate;
      console.log(`✅ Gemini model resolved: ${candidate}`);
      return model;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('No supported Gemini model found for this API key.');
};

const safeGenerate = async (model, prompt) => {
  const result = await model.generateContent(prompt);
  return result.response.text();
};

// @desc    Generate product description
// @route   POST /api/ai/generate-description
exports.generateDescription = async (req, res, next) => {
  try {
    const { title, category, condition, features } = req.body;

    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'Title and category are required.' });
    }

    const model = await getGemini();
    const prompt = `You are a helpful assistant for a college student marketplace called CampusBazaar AI.

Generate a compelling, honest, and detailed product description for a student selling the following item:

Product Title: ${title}
Category: ${category}
Condition: ${condition || 'Not specified'}
Additional Features/Info: ${features || 'Not provided'}

Requirements:
- Write 3-4 sentences that are engaging and student-friendly
- Mention the condition honestly
- Include what makes it suitable for college students
- Keep it under 200 words
- Don't use hyperbole or false claims
- End with a note about why this is a great deal

Return ONLY the description text, nothing else.`;

    const description = await safeGenerate(model, prompt);
    res.json({ success: true, description: description.trim() });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    Generate product title suggestions
// @route   POST /api/ai/generate-title
exports.generateTitle = async (req, res, next) => {
  try {
    const { description, category, condition } = req.body;

    const model = await getGemini();
    const prompt = `Generate 5 compelling product listing titles for a college marketplace for this item:

Category: ${category}
Condition: ${condition}
Description: ${description}

Requirements:
- Each title should be 5-12 words
- Include condition if relevant
- Be specific and searchable
- Student-friendly language
- Return as a JSON array of strings like: ["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"]
- Return ONLY the JSON array, no other text`;

    const text = await safeGenerate(model, prompt);
    const titles = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, titles });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    Suggest price for product
// @route   POST /api/ai/suggest-price
exports.suggestPrice = async (req, res, next) => {
  try {
    const { title, category, condition, originalPrice, features } = req.body;

    const model = await getGemini();
    const prompt = `You are a pricing expert for a college student marketplace in India.

Suggest a fair resale price for this item:
Product: ${title}
Category: ${category}
Condition: ${condition}
Original Purchase Price: ₹${originalPrice || 'Unknown'}
Features: ${features || 'Not specified'}

Return a JSON object with:
{
  "suggestedPrice": <number in INR>,
  "minPrice": <minimum reasonable price>,
  "maxPrice": <maximum reasonable price>,
  "reasoning": "<brief 1-2 sentence explanation>",
  "discountPercentage": <estimated percentage off original price>
}

Consider:
- Indian market for college students
- Current market conditions
- Product condition depreciation
- Category-specific resale value

Return ONLY the JSON object, no markdown or extra text.`;

    const text = await safeGenerate(model, prompt);
    const priceData = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, priceData });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    Detect potential scam
// @route   POST /api/ai/detect-scam
exports.detectScam = async (req, res, next) => {
  try {
    const { title, description, price, category, sellerInfo } = req.body;

    const model = await getGemini();
    const prompt = `You are a scam detection expert for a college marketplace. Analyze this listing for red flags:

Title: ${title}
Description: ${description}
Price: ₹${price}
Category: ${category}
Seller Info: ${sellerInfo || 'Not provided'}

Return a JSON object:
{
  "riskLevel": "low" | "medium" | "high",
  "riskScore": <0-100>,
  "redFlags": ["flag1", "flag2"],
  "greenFlags": ["flag1", "flag2"],
  "recommendation": "<brief advice for buyer>",
  "summary": "<1-2 sentence assessment>"
}

Consider these scam indicators:
- Price too good to be true (e.g., iPhone for ₹1000)
- Vague descriptions
- Pressure to pay outside the platform
- Unrealistic claims
- Missing product details
- Suspicious seller behavior

Return ONLY the JSON object.`;

    const text = await safeGenerate(model, prompt);
    const scamAnalysis = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, scamAnalysis });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    AI Chatbot
// @route   POST /api/ai/chat
exports.chatbot = async (req, res, next) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    const model = await getGemini();

    const systemContext = `You are CampusBuddy, an AI assistant for CampusBazaar AI - a college student marketplace in India.

Your role:
- Help students buy and sell items safely
- Provide marketplace advice and tips
- Answer questions about product listings, pricing, and safety
- Give selling tips and negotiation advice
- Help identify fair prices for items
- Keep responses concise, friendly, and student-appropriate
- If asked about specific listings, note you don't have real-time data

CampusBazaar features:
- Categories: Books, Electronics, Laptops, Mobiles, Notes, Furniture, Hostel Essentials, Cycles, Sports Equipment, Stationery
- Listing types: Sell, Rent, Exchange, Donate
- AI tools for description generation, price estimation, scam detection

Keep responses under 200 words unless complex explanation needed.`;

    const rawHistory = conversationHistory.slice(-10).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    // Gemini requires strictly alternating roles with no consecutive duplicates
    const history = rawHistory.filter((msg, i) => i === 0 || msg.role !== rawHistory[i - 1].role);

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: 'System context: ' + systemContext }] },
        { role: 'model', parts: [{ text: 'Understood! I\'m CampusBuddy, your AI marketplace assistant. How can I help you today?' }] },
        ...history,
      ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response.text();

    res.json({ success: true, response });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    Get selling tips
// @route   POST /api/ai/selling-tips
exports.getSellingTips = async (req, res, next) => {
  try {
    const { category, product, targetAudience } = req.body;

    const model = await getGemini();
    const prompt = `Generate 5 specific, actionable selling tips for a college student selling:
Product: ${product}
Category: ${category}
Target Audience: ${targetAudience || 'College students'}

Return as JSON:
{
  "tips": [
    {"title": "Tip title", "description": "Detailed explanation", "priority": "high/medium/low"}
  ],
  "bestTimeToPost": "string",
  "suggestedHashtags": ["tag1", "tag2"]
}

Make tips specific to college marketplace dynamics.
Return ONLY the JSON object.`;

    const text = await safeGenerate(model, prompt);
    const tipsData = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ success: true, tipsData });
  } catch (err) {
    if (err.message.includes('API key')) {
      return res.status(503).json({ success: false, message: 'Gemini API key not configured in backend .env file.' });
    }
    console.error('Gemini AI error:', err.message);
    return res.status(503).json({ success: false, message: `AI error: ${err.message}` });
  }
};

// @desc    Get product recommendations
// @route   POST /api/ai/recommendations
exports.getRecommendations = async (req, res, next) => {
  try {
    const { interests, budget, college } = req.body;
    const Product = require('../models/Product');

    const categories = interests?.length > 0 ? interests : ['Electronics', 'Books'];
    const maxPrice = budget || 5000;

    const products = await Product.find({
      status: 'active',
      category: { $in: categories },
      price: { $lte: maxPrice },
    })
      .sort({ rating: -1, views: -1 })
      .limit(8)
      .populate('seller', 'name avatar isSellerVerified')
      .lean();

    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};
