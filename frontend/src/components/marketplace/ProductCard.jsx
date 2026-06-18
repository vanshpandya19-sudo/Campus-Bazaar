import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Eye, MapPin, BadgeCheck } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleWishlist } from '../../store/slices/wishlistSlice';
import { formatPrice, formatDate, getConditionColor, getListingTypeColor, truncate } from '../../utils/constants';
import { StarRating } from '../common/index.jsx';

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const { wishlisted } = useSelector(s => s.wishlist);
  const isWishlisted = wishlisted.includes(product._id);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) dispatch(toggleWishlist(product._id));
  };

  const listingTypeLabel = { sell: 'For Sale', rent: 'For Rent', exchange: 'Exchange', donate: 'Free / Donate' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="card-product group cursor-pointer"
    >
      <Link to={`/products/${product._id}`} className="block">
        {/* Image */}
        <div className="relative image-zoom-container aspect-[4/3] bg-[var(--bg-tertiary)]">
          <img
            src={product.images?.[0]?.url || 'https://via.placeholder.com/400x300?text=No+Image'}
            alt={product.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {/* Overlay actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all transform translate-y-1 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 ${
              isWishlisted ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600 hover:bg-red-50 hover:text-red-500'
            }`}
          >
            <Heart size={16} className={isWishlisted ? 'fill-white' : ''} />
          </button>

          {/* Views */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 text-white text-xs backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <Eye size={12} />
            <span>{product.views}</span>
          </div>

          {/* Featured badge */}
          {product.isFeatured && (
            <div className="absolute top-3 left-3 px-2 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-xs font-semibold">
              ⭐ Featured
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-sm leading-tight line-clamp-2 flex-1">
              {truncate(product.title, 60)}
            </h3>
          </div>

          {/* Tags Row */}
          <div className="flex items-center gap-1.5 flex-wrap mb-3">
            <span className={`badge text-xs ${getConditionColor(product.condition)}`}>
              {product.condition}
            </span>
            <span className={`badge text-xs ${getListingTypeColor(product.listingType)}`}>
              {listingTypeLabel[product.listingType]}
            </span>
          </div>

          {/* Category */}
          <p className="text-xs text-[var(--text-secondary)] mb-2">{product.category}</p>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="mb-2">
              <StarRating rating={product.rating} count={product.reviewCount} />
            </div>
          )}

          {/* Seller & location */}
          <div className="flex items-center gap-1.5 mb-3">
            <img
              src={product.seller?.avatar?.url || `https://ui-avatars.com/api/?name=${product.seller?.name}&size=24&background=6366f1&color=fff`}
              alt={product.seller?.name}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-xs text-[var(--text-secondary)] truncate">{product.seller?.name}</span>
            {product.seller?.isSellerVerified && <BadgeCheck size={13} className="text-indigo-500 shrink-0" />}
          </div>

          {product.college && (
            <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)] mb-3">
              <MapPin size={11} />
              <span className="truncate">{product.college}</span>
            </div>
          )}

          {/* Price & Date */}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
            <div>
              <p className="font-bold text-lg gradient-text">{formatPrice(product.price)}</p>
              {product.originalPrice > product.price && (
                <p className="text-xs text-[var(--text-secondary)] line-through">
                  {formatPrice(product.originalPrice)}
                </p>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{formatDate(product.createdAt)}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
