import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { fetchWishlist, toggleWishlist } from '../../store/slices/wishlistSlice';
import { formatPrice, formatDate } from '../../utils/constants';
import { SkeletonCard } from '../../components/common/index.jsx';
import ProductCard from '../../components/marketplace/ProductCard';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector(s => s.wishlist);

  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl mb-1 flex items-center gap-3">
          <Heart size={28} className="text-pink-500 fill-pink-500" /> My Wishlist
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">{items.length} saved products</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 card max-w-md mx-auto">
          <Heart size={56} className="mx-auto mb-4 text-pink-300" />
          <h2 className="font-display font-bold text-xl mb-2">Your wishlist is empty</h2>
          <p className="text-[var(--text-secondary)] text-sm mb-6">Browse the marketplace and save products you love</p>
          <Link to="/marketplace" className="btn-primary inline-flex items-center gap-2"><ShoppingBag size={18} /> Explore Marketplace</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, i) => item.product && <ProductCard key={item._id} product={item.product} index={i} />)}
        </div>
      )}
    </div>
  );
}
