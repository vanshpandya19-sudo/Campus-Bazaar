import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Package, TrendingUp, AlertTriangle, BadgeCheck, Trash2, Star, BarChart3, ShoppingBag, Eye } from 'lucide-react';
import api from '../../utils/api';
import { formatDate, formatPrice } from '../../utils/constants';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api.get('/admin/stats').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'users') api.get('/users').then(r => setUsers(r.data.users));
    if (tab === 'products') api.get('/products?limit=20').then(r => setProducts(r.data.products));
    if (tab === 'reports') api.get('/reports').then(r => setReports(r.data.reports));
  }, [tab]);

  const toggleUserStatus = async (id) => {
    await api.put(`/users/${id}/status`);
    setUsers(u => u.map(x => x._id === id ? { ...x, isActive: !x.isActive } : x));
    toast.success('User status updated');
  };

  const toggleFeature = async (id) => {
    await api.put(`/admin/products/${id}/feature`);
    setProducts(p => p.map(x => x._id === id ? { ...x, isFeatured: !x.isFeatured } : x));
    toast.success('Product feature status updated');
  };

  const verifyUser = async (id) => {
    await api.put(`/admin/users/${id}/verify-seller`);
    setUsers(u => u.map(x => x._id === id ? { ...x, isSellerVerified: !x.isSellerVerified } : x));
    toast.success('Seller verification updated');
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    setProducts(p => p.filter(x => x._id !== id));
    toast.success('Product deleted');
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
    { id: 'users',    label: 'Users',    icon: <Users size={16} /> },
    { id: 'products', label: 'Products', icon: <Package size={16} /> },
    { id: 'reports',  label: 'Reports',  icon: <AlertTriangle size={16} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Star size={20} className="text-white" />
          </div>
          Admin Dashboard
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">Manage the CampusBazaar AI platform</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] mb-6 w-fit">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-white dark:bg-[var(--bg-secondary)] text-indigo-600 shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <div key={i} className="shimmer h-28 rounded-2xl" />)}
          </div>
        ) : data && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users',      value: data.stats.totalUsers,      icon: <Users size={22} />,       color: 'from-indigo-500 to-violet-600' },
                { label: 'Total Products',   value: data.stats.totalProducts,   icon: <Package size={22} />,     color: 'from-emerald-500 to-teal-600' },
                { label: 'Active Listings',  value: data.stats.activeListings,  icon: <ShoppingBag size={22} />, color: 'from-blue-500 to-cyan-600' },
                { label: 'Pending Reports',  value: data.stats.pendingReports,  icon: <AlertTriangle size={22} />, color: 'from-red-500 to-rose-600' },
                { label: 'Sold Products',    value: data.stats.soldProducts,    icon: <TrendingUp size={22} />,  color: 'from-amber-500 to-orange-600' },
                { label: 'New Users (7d)',   value: data.stats.newUsers,        icon: <Users size={22} />,       color: 'from-pink-500 to-rose-600' },
                { label: 'New Products (7d)',value: data.stats.newProducts,     icon: <Package size={22} />,     color: 'from-violet-500 to-purple-600' },
              ].map((s, i) => (
                <motion.div key={s.label} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.07 }}
                  className="card p-5 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-lg shrink-0`}>{s.icon}</div>
                  <div>
                    <div className="font-display font-bold text-2xl">{s.value?.toLocaleString()}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{s.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Category Breakdown & Recent Users side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h2 className="font-semibold mb-4">Category Breakdown</h2>
                <div className="space-y-3">
                  {data.categoryStats?.slice(0,8).map(c => (
                    <div key={c._id} className="flex items-center gap-3">
                      <span className="text-sm w-28 truncate text-[var(--text-secondary)]">{c._id}</span>
                      <div className="flex-1 h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full"
                          style={{ width: `${Math.min(100, (c.count / (data.categoryStats[0]?.count || 1)) * 100)}%` }} />
                      </div>
                      <span className="text-xs font-semibold w-8 text-right">{c.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <h2 className="font-semibold mb-4">Recent Users</h2>
                <div className="space-y-3">
                  {data.recentUsers?.map(u => (
                    <div key={u._id} className="flex items-center gap-3">
                      <img src={u.avatar?.url || `https://ui-avatars.com/api/?name=${u.name}&size=36&background=6366f1&color=fff`}
                        alt={u.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{u.name}</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">{u.email}</p>
                      </div>
                      <span className="text-xs text-[var(--text-secondary)] shrink-0">{formatDate(u.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-tertiary)]">
                  {['User','Email','College','Verified','Seller','Status','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={u.avatar?.url || `https://ui-avatars.com/api/?name=${u.name}&size=32&background=6366f1&color=fff`}
                          alt={u.name} className="w-8 h-8 rounded-lg object-cover" />
                        <span className="font-medium truncate max-w-[120px]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] truncate max-w-[150px]">{u.email}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] truncate max-w-[120px]">{u.college || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.isVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {u.isVerified ? '✓ Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.isSellerVerified ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-500'}`}>
                        {u.isSellerVerified ? '✓ Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {u.isActive ? 'Active' : 'Banned'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => verifyUser(u._id)}
                          className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-500 transition-colors" title="Toggle seller verify">
                          <BadgeCheck size={15} />
                        </button>
                        <button onClick={() => toggleUserStatus(u._id)}
                          className={`p-1.5 rounded-lg transition-colors text-xs font-medium px-2 ${u.isActive ? 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500' : 'hover:bg-green-50 text-green-500'}`}>
                          {u.isActive ? 'Ban' : 'Unban'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-tertiary)]">
                  {['Product','Category','Price','Seller','Status','Views','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={p.images?.[0]?.url || 'https://via.placeholder.com/32'} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        <span className="font-medium truncate max-w-[150px]">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{p.category}</td>
                    <td className="px-4 py-3 font-semibold gradient-text">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] truncate max-w-[100px]">{p.seller?.name}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{p.views}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link to={`/products/${p._id}`} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"><Eye size={15} /></Link>
                        <button onClick={() => toggleFeature(p._id)}
                          className={`p-1.5 rounded-lg transition-colors ${p.isFeatured ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}`} title="Toggle featured">
                          <Star size={15} className={p.isFeatured ? 'fill-amber-500' : ''} />
                        </button>
                        <button onClick={() => deleteProduct(p._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="card p-12 text-center">
              <AlertTriangle size={40} className="mx-auto mb-3 text-[var(--text-secondary)] opacity-40" />
              <p className="text-[var(--text-secondary)]">No reports yet</p>
            </div>
          ) : reports.map(r => (
            <div key={r._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <img src={r.reporter?.avatar?.url || `https://ui-avatars.com/api/?name=${r.reporter?.name}&size=36&background=ef4444&color=fff`}
                    alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">{r.reporter?.name} <span className="text-[var(--text-secondary)] font-normal">reported</span> {r.type}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{r.description}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`badge ${r.status === 'pending' ? 'bg-amber-100 text-amber-700' : r.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.status}</span>
                  {r.status === 'pending' && (
                    <button onClick={() => api.put(`/reports/${r._id}`, { status: 'resolved' }).then(() => setReports(rep => rep.map(x => x._id === r._id ? { ...x, status: 'resolved' } : x)))}
                      className="text-xs text-green-600 hover:underline">Resolve</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
