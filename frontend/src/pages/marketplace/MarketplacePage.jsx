import { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, Search, ChevronDown, Grid3X3, List } from 'lucide-react';
import { fetchProducts, setFilters, clearFilters, appendProducts } from '../../store/slices/productSlice';
import ProductCard from '../../components/marketplace/ProductCard';
import { SkeletonCard, EmptyState } from '../../components/common/index.jsx';
import { CATEGORIES, CONDITIONS, LISTING_TYPES, SORT_OPTIONS } from '../../utils/constants';

export default function MarketplacePage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, pagination, filters } = useSelector(s => s.products);
  const [showFilters, setShowFilters] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const observerRef = useRef(null);
  const sentinelRef = useRef(null);

  // Sync URL params to filters on load
  useEffect(() => {
    const urlFilters = {};
    if (searchParams.get('search')) urlFilters.search = searchParams.get('search');
    if (searchParams.get('category')) urlFilters.category = searchParams.get('category');
    if (Object.keys(urlFilters).length) dispatch(setFilters(urlFilters));
  }, []);

  useEffect(() => {
    setPage(1);
    dispatch(fetchProducts({ ...filters, page: 1 }));
  }, [filters, dispatch]);

  // Infinite scroll
  useEffect(() => {
    if (!sentinelRef.current) return;
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && pagination?.hasMore && !loading && !isFetchingMore) {
        loadMore();
      }
    }, { threshold: 0.1 });
    observerRef.current.observe(sentinelRef.current);
    return () => observerRef.current?.disconnect();
  }, [pagination, loading, isFetchingMore, page]);

  const loadMore = async () => {
    if (isFetchingMore) return;
    setIsFetchingMore(true);
    const nextPage = page + 1;
    const res = await dispatch(fetchProducts({ ...filters, page: nextPage }));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(appendProducts(res.payload));
      setPage(nextPage);
    }
    setIsFetchingMore(false);
  };

  const handleSearchSubmit = e => {
    e.preventDefault();
    dispatch(setFilters({ search: localSearch }));
    setSearchParams(localSearch ? { search: localSearch } : {});
  };

  const updateFilter = (key, val) => dispatch(setFilters({ [key]: val }));
  const handleClear = () => { dispatch(clearFilters()); setLocalSearch(''); setSearchParams({}); };

  const activeFiltersCount = [filters.category, filters.condition, filters.listingType, filters.search].filter(Boolean).length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display font-bold text-3xl text-white mb-2">Campus Marketplace</h1>
          <p className="text-indigo-200 text-sm mb-6">{pagination?.total?.toLocaleString() || 0} products available from students like you</p>
          <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={localSearch} onChange={e => setLocalSearch(e.target.value)}
                placeholder="Search books, laptops, cycles..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/95 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm" />
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-white text-indigo-600 font-semibold hover:bg-indigo-50 transition-all text-sm shadow">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters — Desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <FilterPanel filters={filters} updateFilter={updateFilter} onClear={handleClear} />
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button onClick={() => setShowFilters(true)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] text-sm font-medium hover:border-indigo-400 transition-all">
                  <SlidersHorizontal size={16} />
                  Filters
                  {activeFiltersCount > 0 && <span className="w-5 h-5 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center">{activeFiltersCount}</span>}
                </button>
                {activeFiltersCount > 0 && (
                  <button onClick={handleClear} className="flex items-center gap-1 text-xs text-red-500 hover:underline">
                    <X size={13} /> Clear all
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3 ml-auto">
                <p className="text-sm text-[var(--text-secondary)] hidden sm:block">
                  {products.length} of {pagination?.total || 0} products
                </p>
                <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}
                  className="input py-2 text-sm w-auto">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {[
                  filters.search && { label: `"${filters.search}"`, key: 'search' },
                  filters.category && { label: filters.category, key: 'category' },
                  filters.condition && { label: filters.condition, key: 'condition' },
                  filters.listingType && { label: filters.listingType, key: 'listingType' },
                ].filter(Boolean).map(f => (
                  <span key={f.key} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium">
                    {f.label}
                    <button onClick={() => updateFilter(f.key, '')} className="ml-0.5 hover:opacity-70"><X size={12} /></button>
                  </span>
                ))}
              </div>
            )}

            {/* Product Grid */}
            {loading && page === 1 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array(9).fill(0).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <EmptyState icon="🔍" title="No products found"
                description="Try adjusting your filters or search terms to find what you're looking for."
                action={<button onClick={handleClear} className="btn-primary">Clear Filters</button>} />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((p, i) => <ProductCard key={p._id} product={p} index={i % 6} />)}
                </div>
                {isFetchingMore && (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                )}
                {!pagination?.hasMore && products.length > 0 && (
                  <p className="text-center text-sm text-[var(--text-secondary)] py-8">You've seen all products 🎉</p>
                )}
              </>
            )}
            {/* Infinite scroll sentinel */}
            <div ref={sentinelRef} className="h-4" />
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setShowFilters(false)} />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-80 bg-[var(--bg-primary)] border-r border-[var(--border-color)] overflow-y-auto lg:hidden">
              <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
                <h2 className="font-semibold">Filters</h2>
                <button onClick={() => setShowFilters(false)} className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)]"><X size={20} /></button>
              </div>
              <div className="p-5">
                <FilterPanel filters={filters} updateFilter={updateFilter} onClear={handleClear} onClose={() => setShowFilters(false)} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPanel({ filters, updateFilter, onClear, onClose }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Filters</h3>
        <button onClick={onClear} className="text-xs text-indigo-500 hover:underline">Clear all</button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium mb-3">Category</label>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {CATEGORIES.map(cat => (
            <label key={cat.name} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="radio" name="category" value={cat.name}
                checked={filters.category === cat.name}
                onChange={() => updateFilter('category', filters.category === cat.name ? '' : cat.name)}
                className="accent-indigo-500" />
              <span className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                {cat.icon} {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Listing Type */}
      <div>
        <label className="block text-sm font-medium mb-3">Listing Type</label>
        <div className="grid grid-cols-2 gap-2">
          {LISTING_TYPES.map(t => (
            <button key={t.value} onClick={() => updateFilter('listingType', filters.listingType === t.value ? '' : t.value)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                filters.listingType === t.value ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-300'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Condition */}
      <div>
        <label className="block text-sm font-medium mb-3">Condition</label>
        <div className="space-y-1.5">
          {CONDITIONS.map(c => (
            <label key={c} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="radio" name="condition" value={c}
                checked={filters.condition === c}
                onChange={() => updateFilter('condition', filters.condition === c ? '' : c)}
                className="accent-indigo-500" />
              <span className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{c}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-medium mb-3">Price Range (₹)</label>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" min="0"
            onChange={e => updateFilter('minPrice', e.target.value)}
            className="input text-sm py-2" />
          <input type="number" placeholder="Max" min="0"
            onChange={e => updateFilter('maxPrice', e.target.value)}
            className="input text-sm py-2" />
        </div>
      </div>

      {onClose && (
        <button onClick={onClose} className="w-full btn-primary py-2.5 text-sm">Apply Filters</button>
      )}
    </div>
  );
}
