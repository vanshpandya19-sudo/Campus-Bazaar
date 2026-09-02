const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const wishlistRoutes = require('./routes/wishlist');
const messageRoutes = require('./routes/messages');
const notificationRoutes = require('./routes/notifications');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');
const reportRoutes = require('./routes/reports');

const app = express();
const server = http.createServer(app);

// Helper for dynamic CORS origin resolution
const checkAllowedOrigin = (origin, callback) => {
  if (!origin) return callback(null, true);
  
  const allowed = [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:5000',
  ].filter(Boolean);

  // Check direct matches
  if (allowed.includes(origin)) {
    return callback(null, true);
  }

  // Check if configured FRONTEND_URL contains comma-separated list
  if (process.env.FRONTEND_URL && process.env.FRONTEND_URL.includes(',')) {
    const list = process.env.FRONTEND_URL.split(',').map(s => s.trim());
    if (list.includes(origin)) return callback(null, true);
  }

  // Allow all vercel & railway deployment & preview URLs
  if (
    origin.endsWith('.vercel.app') ||
    origin.endsWith('.up.railway.app') ||
    origin.endsWith('.railway.app') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    return callback(null, true);
  }

  // Default to allowing the origin
  return callback(null, true);
};

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: checkAllowedOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Socket.io connection handling
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.join(userId);
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });

  socket.on('sendMessage', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receiveMessage', data);
    }
  });

  socket.on('typing', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('userTyping', { senderId: data.senderId });
    }
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
    console.log('User disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Security Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // Allows flexible asset loading for SPAs
}));
app.use(mongoSanitize());

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Strict rate limiting for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

// CORS
app.use(cors({
  origin: checkAllowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Database connection middleware for requests
app.use(async (req, res, next) => {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
    } catch (dbErr) {
      console.error('Database connection error in request:', dbErr.message);
    }
  }
  next();
});

// Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'CampusBazaar AI API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Serve frontend static build in production/monorepo if dist exists
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 404 Handler for API routes
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Database Connection & Server Start (Standalone)
const PORT = process.env.PORT || 5000;

if (process.env.VERCEL !== '1') {
  if (process.env.MONGODB_URI) {
    connectDB()
      .then(() => {
        server.listen(PORT, '0.0.0.0', () => {
          console.log(`🚀 Server running on port ${PORT}`);
          console.log(`📡 Socket.io ready`);
          console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        });
      })
      .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err.message);
        // Start server anyway so health check and debugging can be accessed
        server.listen(PORT, '0.0.0.0', () => {
          console.log(`🚀 Server running on port ${PORT} (Database pending connection)`);
        });
      });
  } else {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT} (MONGODB_URI not set)`);
    });
  }
}

module.exports = { app, server, io };
