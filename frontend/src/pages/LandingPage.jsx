import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search, Sparkles, ArrowRight, TrendingUp, Shield, Zap, Star,
  ChevronDown, BookOpen, Laptop, Smartphone, Bike, Home, Package,
  Users, ShoppingBag, Award, MessageSquare
} from 'lucide-react';
import { fetchFeatured, fetchTrending } from '../store/slices/productSlice';
import ProductCard from '../components/marketplace/ProductCard';
import { SkeletonCard } from '../components/common/index.jsx';
import { CATEGORIES } from '../utils/constants';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1 } }) };

const STATS = [
  { value: '10,000+', label: 'Active Students', icon: <Users size={22} /> },
  { value: '50,000+', label: 'Products Listed', icon: <ShoppingBag size={22} /> },
  { value: '200+', label: 'Colleges', icon: <Award size={22} /> },
  { value: '₹2Cr+', label: 'Transactions', icon: <TrendingUp size={22} /> },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', college: 'IIT Delhi', avatar: 'PS', text: 'Sold my old laptop in 2 days! The AI pricing tool suggested the perfect price. Absolutely love this platform.', rating: 5 },
  { name: 'Rahul Mehta', college: 'NIT Trichy', avatar: 'RM', text: 'Found all my semester books at half price. The scam detector gave me confidence to buy from strangers.', rating: 5 },
  { name: 'Anjali Patel', college: 'BITS Pilani', avatar: 'AP', text: 'The AI description generator helped me write amazing listings. Got 3x more inquiries on my products!', rating: 5 },
  { name: 'Vikram Singh', college: 'VIT Vellore', avatar: 'VS', text: 'Rented my cycle to a junior and made ₹500/month throughout the semester. Genius idea!', rating: 5 },
];

const FAQS = [
  { q: 'Is CampusBazaar AI free to use?', a: 'Yes! Creating an account, listing products, and browsing the marketplace is completely free. We believe every student deserves access to affordable campus commerce.' },
  { q: 'How does the AI price estimator work?', a: 'Our AI analyzes the product category, condition, original price, and current market trends to suggest the most competitive and fair resale price for your item.' },
  { q: 'Is it safe to buy from other students?', a: 'Safety is our top priority. We have an AI scam detector, seller verification badges, a review system, and secure messaging — all to protect every transaction.' },
  { q: 'Can I list items for rent or exchange?', a: 'Absolutely! CampusBazaar supports 4 listing types: Sell, Rent, Exchange, and Donate — so you can choose exactly how you want to share your items.' },
  { q: 'How do I get a Verified Seller badge?', a: 'Verified badges are granted by our admin team to sellers with consistent positive reviews, verified college email, and a track record of successful transactions.' },
];

export default function LandingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { featured, trending, loading } = useSelector(s => s.products);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('featured');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    dispatch(fetchFeatured());
    dispatch(fetchTrending());
  }, [dispatch]);

  const handleSearch = e => {
    e.preventDefault();
    if (search.trim()) navigate(`/marketplace?search=${encodeURIComponent(search.trim())}`);
  };

  const displayProducts = activeTab === 'featured' ? featured : trending;

  return (
    <div className="overflow-x-hidden">
      {/* ===== HERO ===== */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-[#0d0d1a] dark:via-[#0f0f1a] dark:to-[#12102a]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.25),transparent)]" />

        {/* Floating blobs */}
        <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 12, repeat: Infinity }}
          className="absolute top-20 right-10 w-72 h-72 bg-violet-400/20 rounded-full blur-3xl" />
        <motion.div animate={{ x: [0, -20, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute bottom-20 left-10 w-96 h-96 bg-indigo-400/15 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          {/* Badge */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-semibold mb-6 border border-indigo-200 dark:border-indigo-800">
              <Sparkles size={15} />
              AI-Powered Student Marketplace
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
            className="font-display font-bold text-5xl sm:text-6xl md:text-7xl leading-tight mb-6 max-w-5xl mx-auto">
            Buy, Sell & Trade<br />
            <span className="gradient-text">Within Your Campus</span>
          </motion.h1>

          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
            className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-10">
            The smartest marketplace built exclusively for college students. AI-powered pricing, scam detection, and instant seller connections.
          </motion.p>

          {/* Search Bar */}
          <motion.form variants={fadeUp} initial="hidden" animate="visible" custom={3}
            onSubmit={handleSearch}
            className="flex gap-2 max-w-2xl mx-auto mb-8 p-2 rounded-2xl bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-2xl shadow-indigo-500/10">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search books, laptops, mobiles..."
                className="w-full pl-10 pr-4 py-3 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none text-sm" />
            </div>
            <button type="submit" className="btn-primary px-6 py-3 rounded-xl flex items-center gap-2 shrink-0">
              Search <ArrowRight size={16} />
            </button>
          </motion.form>

          {/* Quick category chips */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
            className="flex flex-wrap justify-center gap-2 mb-12">
            {['Books', 'Laptops', 'Mobiles', 'Cycles', 'Notes'].map(cat => (
              <button key={cat} onClick={() => navigate(`/marketplace?category=${cat}`)}
                className="px-4 py-1.5 rounded-full text-sm font-medium bg-white dark:bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-500 hover:text-indigo-500 transition-all shadow-sm">
                {cat}
              </button>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5}
            className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/marketplace" className="btn-primary text-base px-8 py-4 flex items-center justify-center gap-2">
              <ShoppingBag size={20} /> Explore Marketplace
            </Link>
            <Link to="/register" className="btn-secondary text-base px-8 py-4 flex items-center justify-center gap-2">
              Start Selling Free <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[var(--text-secondary)]">
          <ChevronDown size={24} />
        </motion.div>
      </section>

      {/* ===== STATS ===== */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-violet-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center text-white">
                <div className="flex justify-center mb-2 opacity-80">{stat.icon}</div>
                <div className="font-display font-bold text-3xl md:text-4xl">{stat.value}</div>
                <div className="text-indigo-200 text-sm mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Browse by Category</h2>
            <p className="text-[var(--text-secondary)]">Find exactly what you need from 11 curated categories</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.05 }} whileHover={{ scale: 1.05, y: -4 }}>
                <Link to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                  className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/10 transition-all group">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform`}>
                    {cat.icon}
                  </div>
                  <span className="text-xs font-semibold text-center leading-tight text-[var(--text-secondary)] group-hover:text-indigo-500 transition-colors">{cat.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED / TRENDING PRODUCTS ===== */}
      <section className="section bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display font-bold text-3xl md:text-4xl mb-1">Discover Products</h2>
              <p className="text-[var(--text-secondary)] text-sm">Fresh listings from your campus community</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
              {['featured', 'trending'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-[var(--bg-secondary)] text-indigo-600 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
                  {tab === 'trending' ? '🔥 Trending' : '⭐ Featured'}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : displayProducts.length === 0 ? (
            <div className="text-center py-16 text-[var(--text-secondary)]">
              <ShoppingBag size={48} className="mx-auto mb-4 opacity-30" />
              <p>No products yet. Be the first to list!</p>
              <Link to="/sell" className="btn-primary mt-4 inline-flex">List a Product</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayProducts.slice(0, 8).map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/marketplace" className="btn-secondary inline-flex items-center gap-2">
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== AI FEATURES ===== */}
      <section className="section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-semibold mb-4 border border-violet-200 dark:border-violet-800">
              <Sparkles size={13} /> Powered by Gemini AI
            </span>
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">AI Features Built for Students</h2>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto">Our AI tools make buying and selling smarter, safer, and faster</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '✍️', color: 'from-indigo-500 to-violet-600', title: 'AI Description Generator', desc: 'Write compelling product descriptions in seconds. Just enter your item details and let AI do the rest.' },
              { icon: '💰', color: 'from-emerald-500 to-teal-600', title: 'Smart Price Estimator', desc: 'Get AI-recommended pricing based on condition, category, and current market trends in your campus.' },
              { icon: '🛡️', color: 'from-red-500 to-rose-600', title: 'Scam Detector', desc: 'Paste a suspicious listing and our AI will analyze red flags, risk level, and advise you on safety.' },
              { icon: '🤖', color: 'from-blue-500 to-cyan-600', title: 'Campus AI Chatbot', desc: 'Ask anything about buying, selling, pricing, or campus marketplace tips. Available 24/7.' },
              { icon: '📊', color: 'from-orange-500 to-amber-600', title: 'Trending Analysis', desc: 'See what\'s hot on campus right now. AI tracks demand patterns to help you list at the right time.' },
              { icon: '🎯', color: 'from-pink-500 to-rose-600', title: 'Smart Recommendations', desc: 'AI learns your preferences and budget to surface the most relevant products from your campus.' },
            ].map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card p-6 group hover:border-indigo-300 dark:hover:border-indigo-700">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/ai-assistant" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
              <Sparkles size={18} /> Try AI Assistant Free
            </Link>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section bg-[var(--bg-secondary)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">How It Works</h2>
            <p className="text-[var(--text-secondary)]">Three simple steps to start buying or selling</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-indigo-300 to-violet-300 dark:from-indigo-800 dark:to-violet-800" />
            {[
              { step: '01', icon: '📝', title: 'Create Your Account', desc: 'Sign up free with your college email and set up your profile in under 2 minutes.' },
              { step: '02', icon: '📸', title: 'List or Browse', desc: 'Upload photos, use AI to write your description, and list your item. Or browse thousands of campus listings.' },
              { step: '03', icon: '🤝', title: 'Connect & Trade', desc: 'Message sellers, negotiate prices, and complete safe transactions within your campus.' },
            ].map((step, i) => (
              <motion.div key={step.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="text-center relative">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-3xl mx-auto mb-4 shadow-xl shadow-indigo-500/20 relative z-10">
                  {step.icon}
                </div>
                <div className="text-xs font-bold text-indigo-400 mb-2 tracking-widest">STEP {step.step}</div>
                <h3 className="font-display font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-[var(--text-secondary)] text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Loved by Students</h2>
            <p className="text-[var(--text-secondary)]">Join thousands of happy students across India</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array(5).fill(0).map((_, j) => <Star key={j} size={14} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-color)]">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{t.college}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="section bg-[var(--bg-secondary)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Frequently Asked Questions</h2>
            <p className="text-[var(--text-secondary)]">Everything you need to know about CampusBazaar AI</p>
          </motion.div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-semibold text-sm pr-4">{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={18} className="text-[var(--text-secondary)] shrink-0" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      <p className="px-5 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="relative rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-12 overflow-hidden shadow-2xl shadow-indigo-500/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
            <div className="relative">
              <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">Ready to Join Your Campus Marketplace?</h2>
              <p className="text-indigo-200 text-lg mb-8 max-w-xl mx-auto">Start buying, selling, and trading within your college community today. It's 100% free.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link to="/register" className="px-8 py-4 rounded-xl bg-white text-indigo-600 font-bold hover:bg-indigo-50 transition-all shadow-lg text-base">
                  Get Started Free 🚀
                </Link>
                <Link to="/marketplace" className="px-8 py-4 rounded-xl border-2 border-white/30 text-white font-semibold hover:bg-white/10 transition-all text-base">
                  Browse Marketplace
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
