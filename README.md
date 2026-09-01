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
| AI | Google Gemini |
| Email | Nodemailer |
| Deployment | Vercel (Frontend / Serverless) + Render (Backend) |

---

## 📁 Project Structure

```
campusbazaar/
├── api/
│   └── index.js             # Vercel Serverless Function entry point
├── backend/
│   ├── config/
│   │   └── db.js            # MongoDB connection (cached for serverless & standalone)
│   ├── controllers/         # Express controllers (auth, products, ai, users, messages...)
│   ├── middleware/          # JWT auth & Cloudinary upload middleware
│   ├── models/              # Mongoose models (User, Product, Message, Notification, Report)
│   ├── routes/              # Express route handlers
│   ├── utils/               # Email & database seeder
│   ├── server.js            # Express & Socket.io server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── favicon.svg      # Favicon
│   ├── src/
│   │   ├── components/      # Common, layout, and marketplace components
│   │   ├── pages/           # Landing, Auth, Marketplace, Dashboard, AI, Admin
│   │   ├── store/           # Redux Toolkit store & slices
│   │   ├── styles/          # Tailwind CSS + theme styles
│   │   ├── utils/           # Axios API client & constants
│   │   ├── App.jsx          # Router & Route guards
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── .env.example
├── package.json             # Root monorepo scripts
├── vercel.json              # Root Vercel deployment configuration
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/campusbazaar.git
cd campusbazaar
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your MongoDB URI, JWT_SECRET, Cloudinary, and Gemini API Key in backend/.env
npm run dev
```

### 3. Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🚢 Deployment Guide

### Deploying Frontend to Vercel (Recommended)

1. Push your code to **GitHub**.
2. Go to [vercel.com](https://vercel.com) and click **"Add New" > "Project"**.
3. Import your `campusbazaar` repository.
4. In Project Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: Select `frontend` (or leave default since root `vercel.json` handles builds automatically)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, add:
   - `VITE_API_URL`: URL of your deployed backend (e.g. `https://campusbazaar-backend.onrender.com/api`)
6. Click **Deploy**.

---

### Deploying Backend to Render (For Persistent Socket.io & MongoDB)

1. Go to [render.com](https://render.com) and create a **New Web Service**.
2. Connect your GitHub repository.
3. Configure the settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Add the Environment Variables from `backend/.env.example`:
   - `MONGODB_URI`: Your MongoDB Atlas URI
   - `JWT_SECRET`: Random secure string
   - `FRONTEND_URL`: Your Vercel frontend URL (e.g. `https://your-app.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `GEMINI_API_KEY`
5. Click **Create Web Service**.

---

## 🔑 Getting API Keys

### Gemini API (Free)
1. Visit [aistudio.google.com](https://aistudio.google.com)
2. Click **"Get API Key"** and copy your key.
3. Set `GEMINI_API_KEY` in your backend environment variables.

### Cloudinary (Free)
1. Sign up at [cloudinary.com](https://cloudinary.com).
2. Copy `Cloud Name`, `API Key`, and `API Secret` from Dashboard.

### MongoDB Atlas (Free 512MB)
1. Create a free cluster on [mongodb.com/atlas](https://mongodb.com/atlas).
2. Under "Database Access", create a user with read/write privileges.
3. Under "Network Access", allow access from anywhere (`0.0.0.0/0`).
4. Copy the connection string format:
   `mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/campusbazaar?retryWrites=true&w=majority`

---

## 📝 License

MIT License — free to use and customize.
