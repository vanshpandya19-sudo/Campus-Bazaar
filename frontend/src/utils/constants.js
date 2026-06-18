export const CATEGORIES = [
  { name: 'Books', icon: '📚', color: 'from-indigo-400 to-purple-500', slug: 'books' },
  { name: 'Electronics', icon: '⚡', color: 'from-pink-400 to-red-500', slug: 'electronics' },
  { name: 'Laptops', icon: '💻', color: 'from-cyan-400 to-blue-500', slug: 'laptops' },
  { name: 'Mobiles', icon: '📱', color: 'from-green-400 to-teal-500', slug: 'mobiles' },
  { name: 'Notes', icon: '📝', color: 'from-yellow-400 to-orange-500', slug: 'notes' },
  { name: 'Furniture', icon: '🪑', color: 'from-purple-400 to-pink-500', slug: 'furniture' },
  { name: 'Hostel Essentials', icon: '🏠', color: 'from-orange-400 to-amber-500', slug: 'hostel-essentials' },
  { name: 'Cycles', icon: '🚲', color: 'from-lime-400 to-green-500', slug: 'cycles' },
  { name: 'Sports Equipment', icon: '⚽', color: 'from-red-400 to-rose-500', slug: 'sports-equipment' },
  { name: 'Stationery', icon: '✏️', color: 'from-teal-400 to-cyan-500', slug: 'stationery' },
  { name: 'Others', icon: '📦', color: 'from-slate-400 to-gray-500', slug: 'others' },
];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

export const LISTING_TYPES = [
  { value: 'sell', label: 'Sell', icon: '🛒', color: 'indigo' },
  { value: 'rent', label: 'Rent', icon: '🔄', color: 'amber' },
  { value: 'exchange', label: 'Exchange', icon: '🔃', color: 'violet' },
  { value: 'donate', label: 'Donate', icon: '💝', color: 'pink' },
];

export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-rating', label: 'Top Rated' },
  { value: '-views', label: 'Most Popular' },
];

export const formatPrice = (price) => {
  if (price === 0) return 'Free';
  return `₹${price.toLocaleString('en-IN')}`;
};

export const formatDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const getConditionColor = (condition) => {
  const colors = {
    'New': 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400',
    'Like New': 'text-teal-600 bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400',
    'Good': 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    'Fair': 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400',
    'Poor': 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[condition] || 'text-gray-600 bg-gray-100';
};

export const getListingTypeColor = (type) => {
  const colors = {
    sell: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400',
    rent: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400',
    exchange: 'text-violet-600 bg-violet-100 dark:bg-violet-900/30 dark:text-violet-400',
    donate: 'text-pink-600 bg-pink-100 dark:bg-pink-900/30 dark:text-pink-400',
  };
  return colors[type] || colors.sell;
};

export const truncate = (str, n) => str?.length > n ? str.substring(0, n) + '...' : str;

export const generateStars = (rating) => {
  return Array.from({ length: 5 }, (_, i) => i < Math.round(rating) ? '⭐' : '☆').join('');
};
