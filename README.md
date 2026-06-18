# 🎓 CampusBazaar AI — Smart Student Marketplace

A **production-ready, full-stack MERN** application with AI features — a modern marketplace built exclusively for college students to buy, sell, rent, exchange, and donate products within their campus community.

---

## ✨ Features

### 🛒 Marketplace
- Browse, search, and filter products across 11 categories
- Infinite scroll pagination
- Advanced filters (category, condition, listing type, price range)
- Multiple listing types: **Sell · Rent · Exchange · Donate**
- Product image gallery with zoom
- Real-time view counter
- Share products

### 🤖 AI Features (Powered by Gemini)
- **AI Description Generator** — Write product descriptions in seconds
- **Smart Price Estimator** — AI-suggested fair market pricing
- **Scam Detector** — Analyze listings for red flags
- **AI Chatbot (CampusBuddy)** — 24/7 marketplace assistant
- **Title Generator** — 5 SEO-optimized title suggestions
- **Selling Tips** — Strategy & hashtag suggestions per product

### 👤 User Features
- JWT Authentication with bcrypt
- Email verification
- Profile management with avatar upload
- Dashboard with stats (listings, views, sales, rating)
- Product reviews & star ratings
- Wishlist with price alerts
- Real-time messaging (Socket.io)
- Push notifications

### 🛡️ Admin Panel
- Platform statistics & category breakdown
- User management (ban/unban, verify sellers)
- Product moderation (feature/delete)
- Report management

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Redux Toolkit |
| Styling | Tailwind CSS + Framer Motion |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcrypt |
| Real-time | Socket.io |
| File Upload | Cloudinary |
| AI | Google Gemini 1.5 Flash |
| Email | Nodemailer |
| Deployment | Vercel (FE) + Render (BE) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Cloudinary account
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

---

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/campusbazaar-ai.git
cd campusbazaar-ai

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

### 2. Configure Environment Variables

**Backend** — copy and fill in `backend/.env`:
```bash
cp backend/.env.example backend/.env
```

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/campusbazaar
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_SERVICE=gmail
EMAIL_USERNAME=your@gmail.com
EMAIL_PASSWORD=your_app_password

GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173
```

**Frontend** — copy and fill in `frontend/.env`:
```bash
cp frontend/.env.example frontend/.env
```
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 5 sample users (1 admin + 4 students)
- 12 sample product listings across categories

**Admin login:** `admin@campusbazaar.ai` / `Admin@1234`  
**Test user:** `rahul@iitd.ac.in` / `Test@1234`

---

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## 📁 Project Structure

```
campusbazaar/
├── backend/
│   ├── controllers/         # Business logic
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── users.js
│   │   ├── messages.js
│   │   ├── wishlist.js
│   │   ├── ai.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js          # JWT verification
│   │   └── upload.js        # Cloudinary + Multer
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── index.js         # Message, Notification, Wishlist, Report
│   ├── routes/              # Express routers
│   ├── utils/
│   │   ├── email.js
│   │   └── seeder.js
│   ├── .env.example
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/      # Shared UI components
    │   │   ├── layout/      # Navbar, Footer
    │   │   └── marketplace/ # ProductCard
    │   ├── pages/
    │   │   ├── auth/        # Login, Register, etc.
    │   │   ├── marketplace/ # Listing, Detail, Sell
    │   │   ├── dashboard/   # Dashboard, Profile, etc.
    │   │   ├── ai/          # AI Assistant
    │   │   └── admin/       # Admin Panel
    │   ├── store/
    │   │   └── slices/      # Redux slices
    │   ├── utils/
    │   │   ├── api.js       # Axios instance
    │   │   └── constants.js # Categories, helpers
    │   ├── styles/
    │   │   └── index.css    # Tailwind + custom CSS
    │   └── App.jsx
    └── vite.config.js
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/forgot-password` | Send reset email |
| PUT | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/auth/verify-email/:token` | Verify email |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (with filters) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create listing 🔒 |
| PUT | `/api/products/:id` | Update listing 🔒 |
| DELETE | `/api/products/:id` | Delete listing 🔒 |
| GET | `/api/products/trending` | Trending products |
| GET | `/api/products/featured` | Featured products |
| POST | `/api/products/:id/reviews` | Add review 🔒 |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-description` | Generate description 🔒 |
| POST | `/api/ai/suggest-price` | Suggest price 🔒 |
| POST | `/api/ai/detect-scam` | Detect scam 🔒 |
| POST | `/api/ai/chat` | Chatbot 🔒 |
| POST | `/api/ai/generate-title` | Generate titles 🔒 |
| POST | `/api/ai/selling-tips` | Selling tips 🔒 |

🔒 = Requires authentication

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
# Set environment variable: VITE_API_URL=https://your-backend.render.com/api
```

### Backend → Render

1. Create new **Web Service** on Render
2. Connect your GitHub repo
3. Set **Root Directory** to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add all environment variables from `.env.example`
7. Set `NODE_ENV=production` and `FRONTEND_URL=https://your-app.vercel.app`

---

## 🔑 Getting API Keys

### Gemini API (Free)
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with Google account
3. Click **"Get API Key"** → Create new key
4. Add to backend `.env` as `GEMINI_API_KEY`

### Cloudinary (Free tier: 25GB)
1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Go to Dashboard → copy Cloud Name, API Key, API Secret

### MongoDB Atlas (Free tier: 512MB)
1. Sign up at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free cluster
3. Get connection string → replace `<password>` with your DB password

---

## 🎨 Design System

- **Primary:** Indigo (#6366f1) → Violet (#8b5cf6) gradient
- **Typography:** Inter (body) + Plus Jakarta Sans (headings)
- **Radius:** 12px cards, 16px modals, 20px product cards
- **Dark mode:** CSS variables with `dark:` Tailwind prefix
- **Animations:** Framer Motion throughout

---

## 📝 License

MIT License — free to use for personal and commercial projects.

---

## 🤝 Contributing

Pull requests welcome! For major changes, please open an issue first.

---

Built with ❤️ for college students across India 🎓
