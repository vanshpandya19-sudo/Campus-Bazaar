import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Sparkles, Tag, DollarSign, ImagePlus, Info, ChevronDown } from 'lucide-react';
import { createProduct } from '../../store/slices/productSlice';
import { CATEGORIES, CONDITIONS, LISTING_TYPES } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function SellProductPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.products);
  const { user } = useSelector(s => s.auth);
  const fileRef = useRef();

  const [form, setForm] = useState({
    title: '', description: '', price: '', originalPrice: '', category: '',
    condition: 'Good', listingType: 'sell', tags: '', isNegotiable: false,
    rentDuration: '', exchangeFor: '', college: user?.college || '', location: '',
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [aiLoading, setAiLoading] = useState({ desc: false, price: false, title: false });
  const [titleSuggestions, setTitleSuggestions] = useState([]);

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImages = e => {
    const files = Array.from(e.target.files).slice(0, 5 - images.length);
    setImages(prev => [...prev, ...files]);
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = ev => setPreviews(p => [...p, { url: ev.target.result, name: f.name }]);
      reader.readAsDataURL(f);
    });
  };

  const removeImage = idx => {
    setImages(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const aiGenDesc = async () => {
    if (!form.title || !form.category) { toast.error('Enter title and category first'); return; }
    setAiLoading(l => ({ ...l, desc: true }));
    try {
      const { data } = await api.post('/ai/generate-description', { title: form.title, category: form.category, condition: form.condition });
      up('description', data.description);
      toast.success('AI description generated! ✨');
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setAiLoading(l => ({ ...l, desc: false })); }
  };

  const aiGenPrice = async () => {
    if (!form.category || !form.condition) { toast.error('Select category and condition first'); return; }
    setAiLoading(l => ({ ...l, price: true }));
    try {
      const { data } = await api.post('/ai/suggest-price', { title: form.title, category: form.category, condition: form.condition, originalPrice: form.originalPrice });
      up('price', data.priceData.suggestedPrice);
      toast.success(`AI suggests ₹${data.priceData.suggestedPrice} — ${data.priceData.reasoning}`);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setAiLoading(l => ({ ...l, price: false })); }
  };

  const aiGenTitles = async () => {
    if (!form.description || !form.category) { toast.error('Add description and category first'); return; }
    setAiLoading(l => ({ ...l, title: true }));
    try {
      const { data } = await api.post('/ai/generate-title', { description: form.description, category: form.category, condition: form.condition });
      setTitleSuggestions(data.titles);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setAiLoading(l => ({ ...l, title: false })); }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (images.length === 0) { toast.error('Please upload at least one image'); return; }
    if (!form.category) { toast.error('Please select a category'); return; }

    const fd = new FormData();
    images.forEach(img => fd.append('images', img));
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    const res = await dispatch(createProduct(fd));
    if (res.meta.requestStatus === 'fulfilled') {
      navigate('/my-listings');
    }
  };

  const AiButton = ({ onClick, loading: isLoading, label, icon }) => (
    <button type="button" onClick={onClick} disabled={isLoading}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-semibold hover:bg-violet-200 dark:hover:bg-violet-900/50 transition-all disabled:opacity-50">
      {isLoading ? <div className="w-3.5 h-3.5 border-2 border-violet-400/40 border-t-violet-500 rounded-full animate-spin" /> : <Sparkles size={13} />}
      {label}
    </button>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-2">List a Product</h1>
        <p className="text-[var(--text-secondary)] text-sm">Reach thousands of students on your campus. Use AI tools to create the perfect listing.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Images */}
        <div className="card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><ImagePlus size={18} className="text-indigo-500" /> Product Photos</h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
            {previews.map((p, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-[var(--border-color)] group">
                <img src={p.url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <X size={20} className="text-white" />
                </button>
                {i === 0 && <span className="absolute top-1 left-1 text-xs bg-indigo-500 text-white px-1.5 py-0.5 rounded-md font-medium">Main</span>}
              </div>
            ))}
            {previews.length < 5 && (
              <button type="button" onClick={() => fileRef.current.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-[var(--border-color)] flex flex-col items-center justify-center gap-1 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all group">
                <Upload size={22} className="text-[var(--text-secondary)] group-hover:text-indigo-500 transition-colors" />
                <span className="text-xs text-[var(--text-secondary)] group-hover:text-indigo-500">Add Photo</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImages} />
          <p className="text-xs text-[var(--text-secondary)]">Upload up to 5 photos · JPG, PNG, WEBP · Max 5MB each · First photo is the cover</p>
        </div>

        {/* Basic Info */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold flex items-center gap-2"><Info size={18} className="text-indigo-500" /> Basic Information</h2>

          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Product Title *</label>
              <AiButton onClick={aiGenTitles} loading={aiLoading.title} label="AI Suggestions" />
            </div>
            <input required value={form.title} onChange={e => up('title', e.target.value)}
              placeholder="e.g. MTG Biology NEET 2024 Edition — Excellent Condition"
              className="input" maxLength={100} />
            <p className="text-xs text-[var(--text-secondary)] mt-1">{form.title.length}/100</p>
            {/* AI title suggestions */}
            <AnimatePresence>
              {titleSuggestions.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mt-2 p-3 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 space-y-1.5">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mb-2 flex items-center gap-1"><Sparkles size={12} /> AI Title Suggestions</p>
                  {titleSuggestions.map((t, i) => (
                    <button key={i} type="button" onClick={() => { up('title', t); setTitleSuggestions([]); }}
                      className="w-full text-left text-xs p-2 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                      {t}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Category & Condition */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category *</label>
              <select required value={form.category} onChange={e => up('category', e.target.value)} className="input">
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Condition *</label>
              <select value={form.condition} onChange={e => up('condition', e.target.value)} className="input">
                {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Listing Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Listing Type *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LISTING_TYPES.map(t => (
                <button key={t.value} type="button" onClick={() => up('listingType', t.value)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${form.listingType === t.value ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-300'}`}>
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          </div>

          {form.listingType === 'rent' && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Rent Duration / Period</label>
              <input value={form.rentDuration} onChange={e => up('rentDuration', e.target.value)} placeholder="e.g. Per day, Per week, Per semester" className="input" />
            </div>
          )}
          {form.listingType === 'exchange' && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Looking to Exchange For</label>
              <input value={form.exchangeFor} onChange={e => up('exchangeFor', e.target.value)} placeholder="e.g. Any chemistry book, bicycle, etc." className="input" />
            </div>
          )}

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Description *</label>
              <AiButton onClick={aiGenDesc} loading={aiLoading.desc} label="Generate with AI" />
            </div>
            <textarea required rows={5} value={form.description} onChange={e => up('description', e.target.value)}
              placeholder="Describe your product — condition, features, reason for selling, what's included..."
              className="input resize-none" maxLength={2000} />
            <p className="text-xs text-[var(--text-secondary)] mt-1">{form.description.length}/2000</p>
          </div>
        </div>

        {/* Pricing */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold flex items-center gap-2"><DollarSign size={18} className="text-indigo-500" /> Pricing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">{form.listingType === 'donate' ? 'Price (set 0 for free)' : 'Selling Price (₹) *'}</label>
                <AiButton onClick={aiGenPrice} loading={aiLoading.price} label="AI Price" />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-medium">₹</span>
                <input type="number" required min="0" value={form.price} onChange={e => up('price', e.target.value)} placeholder="0" className="input pl-7" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Original Price (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-medium">₹</span>
                <input type="number" min="0" value={form.originalPrice} onChange={e => up('originalPrice', e.target.value)} placeholder="0" className="input pl-7" />
              </div>
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isNegotiable} onChange={e => up('isNegotiable', e.target.checked)} className="w-4 h-4 rounded accent-indigo-500" />
            <span className="text-sm font-medium">Price is negotiable</span>
          </label>
        </div>

        {/* Tags & Location */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold flex items-center gap-2"><Tag size={18} className="text-indigo-500" /> Tags & Location</h2>
          <div>
            <label className="block text-sm font-medium mb-1.5">Tags <span className="text-[var(--text-secondary)] font-normal">(comma-separated)</span></label>
            <input value={form.tags} onChange={e => up('tags', e.target.value)} placeholder="e.g. JEE, organic chemistry, NCERt, reference book" className="input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">College / Campus</label>
              <input value={form.college} onChange={e => up('college', e.target.value)} placeholder="IIT Delhi" className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Location</label>
              <input value={form.location} onChange={e => up('location', e.target.value)} placeholder="Hostel Block A" className="input" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full btn-primary py-4 text-base flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🚀 Publish Listing'}
        </button>
      </form>
    </div>
  );
}
