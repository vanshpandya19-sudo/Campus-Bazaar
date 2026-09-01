const { app } = require('../backend/server');
const connectDB = require('../backend/config/db');

module.exports = async (req, res) => {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
    } catch (err) {
      console.error('Serverless database connection error:', err.message);
    }
  }
  return app(req, res);
};
