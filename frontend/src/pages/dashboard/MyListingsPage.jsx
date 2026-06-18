import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Eye, Package } from 'lucide-react';
import { fetchProducts, deleteProduct } from '../../store/slices/productSlice';
import { formatPrice, formatDate } from '../../utils/constants';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function MyListingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/products/my-listings').then(({ data }) => setListings(data.products)).finally(() => setLoading(false));
  }, []);

  const handleDelete = async id => {
    if (!confirm('Delete this listing?')) return;
    await dispatch(deleteProduct(id));
    setListings(l => l.filter(p => p._id !== id));
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/products/${id}`, { status });
      setListings(l => l.map(p => p._id === id ? { ...p, status } : p));
      toast.success('Status updated');
    } catch { toast.error('Failed to update'); }
  };

  const filtered = filter === 'all' ? listings : listings.filter(p => p.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl mb-1">My Listings</h1>
          <p className="text-[var(--text-secondary)] text-sm">{listings.length} total products listed</p>
        </div>
        <Link to="/sell" className="btn-primary flex items-center gap-2"><Plus size={18} /> New Listing</Link>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'active', 'sold', 'reserved', 'inactive'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all border ${filter === s ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-300'}`}>
            {s} {s === 'all' ? `(${listings.length})` : `(${listings.filter(p => p.status === s).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 card">
          <Package size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-[var(--text-secondary)] mb-4">No listings found</p>
          <Link to="/sell" className="btn-primary inline-flex items-center gap-2"><Plus size={16} /> Create Listing</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card p-4 flex items-center gap-4">
              <img src={p.images?.[0]?.url || 'https://via.placeholder.com/64'} alt={p.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{p.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{p.category} · Listed {formatDate(p.createdAt)}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="font-bold text-sm gradient-text">{formatPrice(p.price)}</span>
                  <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]"><Eye size={12} /> {p.views}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select value={p.status} onChange={e => handleStatusChange(p._id, e.target.value)}
                  className={`text-xs px-2 py-1.5 rounded-lg border font-medium cursor-pointer ${p.status === 'active' ? 'border-green-300 bg-green-50 text-green-700' : p.status === 'sold' ? 'border-gray-300 bg-gray-50 text-gray-600' : 'border-amber-300 bg-amber-50 text-amber-700'}`}>
                  {['active', 'sold', 'reserved', 'inactive'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <Link to={`/products/${p._id}`} className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-indigo-500 transition-all"><Eye size={16} /></Link>
                <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-[var(--text-secondary)] hover:text-red-500 transition-all"><Trash2 size={16} /></button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
