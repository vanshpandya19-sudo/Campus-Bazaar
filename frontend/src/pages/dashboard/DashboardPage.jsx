import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Package, Eye, Star, TrendingUp, BadgeCheck, ArrowRight, ShoppingBag, Heart, MessageSquare, Sparkles } from 'lucide-react';
import api from '../../utils/api';
import { useState } from 'react';
import { formatDate, formatPrice } from '../../utils/constants';
import { SkeletonCard } from '../../components/common/index.jsx';

export default function DashboardPage() {
  const { user } = useSelector(s => s.auth);
  const [stats, setStats] = useState(null);
  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/dashboard').then(({ data }) => {
      setStats(data.stats);
      setRecentListings(data.recentListings);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Active Listings', value: stats?.activeListings ?? '—', icon: <Package size={22} />, color: 'from-indigo-500 to-violet-600', link: '/my-listings' },
    { label: 'Items Sold', value: stats?.soldListings ?? '—', icon: <ShoppingBag size={22} />, color: 'from-emerald-500 to-teal-600', link: '/my-listings?status=sold' },
    { label: 'Total Views', value: stats?.totalViews ?? '—', icon: <Eye size={22} />, color: 'from-blue-500 to-cyan-600', link: '/my-listings' },
    { label: 'Seller Rating', value: stats?.rating ? stats.rating.toFixed(1) : '—', icon: <Star size={22} />, color: 'from-amber-500 to-orange-600', link: '/profile' },
  ];

  const quickLinks = [
    { icon: <Plus size={20} />, label: 'New Listing', to: '/sell', color: 'bg-indigo-500' },
    { icon: <Heart size={20} />, label: 'Wishlist', to: '/wishlist', color: 'bg-pink-500' },
    { icon: <MessageSquare size={20} />, label: 'Messages', to: '/messages', color: 'bg-violet-500' },
    { icon: <Sparkles size={20} />, label: 'AI Tools', to: '/ai-assistant', color: 'bg-amber-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-4">
          <img src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.name}&size=56&background=6366f1&color=fff`}
            alt={user?.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/30" />
          <div>
            <h1 className="font-display font-bold text-2xl">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-[var(--text-secondary)] text-sm flex items-center gap-2">
              {user?.college || 'CampusBazaar Student'}
              {user?.isVerified && <span className="flex items-center gap-1 text-indigo-500 text-xs"><BadgeCheck size={13} /> Verified</span>}
              {user?.isSellerVerified && <span className="flex items-center gap-1 text-amber-500 text-xs"><BadgeCheck size={13} /> Seller</span>}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={s.link} className="card p-5 flex items-center gap-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-lg shrink-0 group-hover:scale-110 transition-transform`}>
                {s.icon}
              </div>
              <div>
                <div className="font-display font-bold text-2xl">{s.value}</div>
                <div className="text-xs text-[var(--text-secondary)] font-medium">{s.label}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {quickLinks.map((q, i) => (
          <motion.div key={q.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.07 }}>
            <Link to={q.to} className="flex items-center gap-3 p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg transition-all group">
              <div className={`w-9 h-9 ${q.color} rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform`}>{q.icon}</div>
              <span className="text-sm font-semibold">{q.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Listings */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-lg">Recent Listings</h2>
          <Link to="/my-listings" className="text-sm text-indigo-500 hover:underline flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <div key={i} className="shimmer h-16 rounded-xl" />)}
          </div>
        ) : recentListings.length === 0 ? (
          <div className="text-center py-10">
            <Package size={40} className="mx-auto mb-3 text-[var(--text-secondary)] opacity-40" />
            <p className="text-[var(--text-secondary)] text-sm mb-4">You haven't listed anything yet</p>
            <Link to="/sell" className="btn-primary inline-flex items-center gap-2 text-sm">
              <Plus size={16} /> Create First Listing
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentListings.map(p => (
              <Link key={p._id} to={`/products/${p._id}`}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors group">
                <img src={p.images?.[0]?.url || 'https://via.placeholder.com/48'} alt={p.title}
                  className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate group-hover:text-indigo-500 transition-colors">{p.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{p.category} · {formatDate(p.createdAt)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-sm gradient-text">{formatPrice(p.price)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    p.status === 'active' ? 'bg-green-100 text-green-600' :
                    p.status === 'sold' ? 'bg-gray-100 text-gray-500' :
                    'bg-amber-100 text-amber-600'
                  }`}>{p.status}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
