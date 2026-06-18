import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Share2, MessageSquare, BadgeCheck, MapPin, Eye, Clock,
  ChevronLeft, ChevronRight, Star, Flag, Shield, Truck, Tag, ZoomIn
} from 'lucide-react';
import { fetchProduct } from '../../store/slices/productSlice';
import { toggleWishlist } from '../../store/slices/wishlistSlice';
import { Spinner, StarRating } from '../../components/common/index.jsx';
import { formatPrice, formatDate, getConditionColor, getListingTypeColor } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product, detailLoading } = useSelector(s => s.products);
  const { user, isAuthenticated } = useSelector(s => s.auth);
  const { wishlisted } = useSelector(s => s.wishlist);
  const [activeImg, setActiveImg] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProduct(id));
    window.scrollTo(0, 0);
  }, [id, dispatch]);

  if (detailLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );

  if (!product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-5xl">😕</p>
      <h2 className="font-display font-bold text-2xl">Product Not Found</h2>
      <Link to="/marketplace" className="btn-primary">Back to Marketplace</Link>
    </div>
  );

  const isWishlisted = wishlisted.includes(product._id);
  const isOwner = user?._id === product.seller?._id;
  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  const handleContact = () => {
    if (!isAuthenticated) { toast.error('Please log in to message the seller'); return; }
    navigate(`/messages/${product.seller._id}`, { state: { product } });
  };

  const handleShare = () => {
    navigator.share?.({ title: product.title, url: window.location.href }) ||
      navigator.clipboard.writeText(window.location.href).then(() => toast.success('Link copied!'));
  };

  const submitReview = async e => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please log in to review'); return; }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, reviewForm);
      toast.success('Review posted!');
      dispatch(fetchProduct(id));
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to post review'); }
    finally { setSubmittingReview(false); }
  };

  const listingLabel = { sell: 'For Sale', rent: 'For Rent', exchange: 'Exchange', donate: 'Free / Donate' };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-6">
        <Link to="/marketplace" className="hover:text-indigo-500 transition-colors">Marketplace</Link>
        <span>/</span>
        <Link to={`/marketplace?category=${product.category}`} className="hover:text-indigo-500 transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="text-[var(--text-primary)] truncate max-w-xs">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Image Gallery */}
        <div>
          <div className="relative rounded-2xl overflow-hidden bg-[var(--bg-tertiary)] aspect-square mb-3 group cursor-zoom-in" onClick={() => setZoomed(true)}>
            <img src={product.images[activeImg]?.url} alt={product.title}
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute top-3 right-3 p-2 bg-black/30 backdrop-blur-sm rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn size={18} />
            </div>
            {product.images.length > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); setActiveImg(i => Math.max(0, i - 1)); }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/30 backdrop-blur-sm rounded-full text-white hover:bg-black/50 transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={e => { e.stopPropagation(); setActiveImg(i => Math.min(product.images.length - 1, i + 1)); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/30 backdrop-blur-sm rounded-full text-white hover:bg-black/50 transition-all">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-indigo-500 scale-105' : 'border-[var(--border-color)] opacity-70 hover:opacity-100'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`badge ${getConditionColor(product.condition)}`}>{product.condition}</span>
              <span className={`badge ${getListingTypeColor(product.listingType)}`}>{listingLabel[product.listingType]}</span>
              {product.isFeatured && <span className="badge bg-amber-100 text-amber-700">⭐ Featured</span>}
            </div>
            <h1 className="font-display font-bold text-2xl md:text-3xl leading-tight mb-2">{product.title}</h1>
            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <span className="flex items-center gap-1"><Eye size={14} /> {product.views} views</span>
              <span className="flex items-center gap-1"><Clock size={14} /> {formatDate(product.createdAt)}</span>
              <span>{product.category}</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="font-display font-bold text-4xl gradient-text">{formatPrice(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-[var(--text-secondary)] line-through text-lg">{formatPrice(product.originalPrice)}</span>
                <span className="badge bg-green-100 text-green-700">{discount}% off</span>
              </>
            )}
          </div>
          {product.isNegotiable && <p className="text-xs text-indigo-500 font-medium">💬 Price is negotiable</p>}

          {/* Rating */}
          {product.reviewCount > 0 && (
            <StarRating rating={product.rating} count={product.reviewCount} size="md" />
          )}

          {/* Description */}
          <div>
            <h3 className="font-semibold text-sm mb-2 text-[var(--text-secondary)] uppercase tracking-wide">Description</h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{product.description}</p>
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-xs text-[var(--text-secondary)]">
                  <Tag size={11} />{tag}
                </span>
              ))}
            </div>
          )}

          {/* Location */}
          {(product.college || product.location) && (
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <MapPin size={16} className="text-indigo-400 shrink-0" />
              <span>{[product.college, product.location].filter(Boolean).join(' · ')}</span>
            </div>
          )}

          {/* Seller Card */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
            <Link to={`/users/${product.seller?._id}`}>
              <img src={product.seller?.avatar?.url || `https://ui-avatars.com/api/?name=${product.seller?.name}&background=6366f1&color=fff`}
                alt={product.seller?.name} className="w-12 h-12 rounded-xl object-cover" />
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Link to={`/users/${product.seller?._id}`} className="font-semibold text-sm hover:text-indigo-500 transition-colors">
                  {product.seller?.name}
                </Link>
                {product.seller?.isSellerVerified && <BadgeCheck size={16} className="text-indigo-500" />}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{product.seller?.college}</p>
              {product.seller?.rating > 0 && <StarRating rating={product.seller.rating} count={product.seller.ratingCount} />}
            </div>
          </div>

          {/* Actions */}
          {!isOwner && (
            <div className="flex gap-3">
              <button onClick={handleContact}
                className="flex-1 btn-primary flex items-center justify-center gap-2 py-3.5">
                <MessageSquare size={18} /> Contact Seller
              </button>
              <button onClick={() => dispatch(toggleWishlist(product._id))}
                className={`p-3.5 rounded-xl border-2 transition-all ${isWishlisted ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-500' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-red-400 hover:text-red-500'}`}>
                <Heart size={20} className={isWishlisted ? 'fill-red-500' : ''} />
              </button>
              <button onClick={handleShare}
                className="p-3.5 rounded-xl border-2 border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-400 hover:text-indigo-500 transition-all">
                <Share2 size={20} />
              </button>
            </div>
          )}

          {isOwner && (
            <div className="flex gap-3">
              <Link to={`/sell?edit=${product._id}`} className="flex-1 btn-secondary text-center py-3">Edit Listing</Link>
              <button onClick={() => setReportOpen(true)}
                className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-red-500 transition-colors">
                <Flag size={15} /> Report
              </button>
            </div>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: <Shield size={16} />, label: 'Secure Chat' },
              { icon: <BadgeCheck size={16} />, label: 'Verified Sellers' },
              { icon: <Star size={16} />, label: 'Rated & Reviewed' },
            ].map(b => (
              <div key={b.label} className="flex flex-col items-center gap-1 p-3 rounded-xl bg-[var(--bg-tertiary)] text-center">
                <span className="text-indigo-500">{b.icon}</span>
                <span className="text-xs text-[var(--text-secondary)] font-medium">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t border-[var(--border-color)] pt-10">
        <h2 className="font-display font-bold text-2xl mb-6">Reviews & Ratings</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Review List */}
          <div className="space-y-4">
            {product.reviews?.length === 0 ? (
              <p className="text-[var(--text-secondary)] text-sm">No reviews yet. Be the first to review!</p>
            ) : product.reviews.map(r => (
              <div key={r._id} className="card p-4">
                <div className="flex items-start gap-3">
                  <img src={r.avatar || `https://ui-avatars.com/api/?name=${r.name}&size=36&background=6366f1&color=fff`}
                    alt={r.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-sm">{r.name}</span>
                      <span className="text-xs text-[var(--text-secondary)]">{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="flex gap-0.5 mb-2">
                      {[1,2,3,4,5].map(s => <span key={s} className={`text-sm ${s <= r.rating ? 'text-amber-400' : 'text-gray-300'}`}>★</span>)}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{r.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Write Review */}
          {isAuthenticated && !isOwner && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Write a Review</h3>
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Rating</label>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                        className={`text-2xl transition-transform hover:scale-110 ${s <= reviewForm.rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}`}>★</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Review</label>
                  <textarea rows={4} required value={reviewForm.comment}
                    onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                    placeholder="Share your experience with this product..."
                    className="input resize-none" />
                </div>
                <button type="submit" disabled={submittingReview} className="btn-primary w-full py-3 disabled:opacity-60">
                  {submittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {zoomed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setZoomed(false)}>
            <motion.img initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
              src={product.images[activeImg]?.url} alt={product.title}
              className="max-w-full max-h-full object-contain rounded-xl" onClick={e => e.stopPropagation()} />
            <button onClick={() => setZoomed(false)} className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all">
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
