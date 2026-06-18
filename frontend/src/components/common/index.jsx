export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-4', lg: 'w-12 h-12 border-4' };
  return <div className={`${sizes[size]} border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="card-product overflow-hidden">
      <div className="shimmer h-52 w-full" />
      <div className="p-4 space-y-3">
        <div className="shimmer h-4 rounded-lg w-3/4" />
        <div className="shimmer h-3 rounded-lg w-1/2" />
        <div className="flex justify-between items-center pt-1">
          <div className="shimmer h-5 rounded-lg w-1/3" />
          <div className="shimmer h-8 rounded-lg w-20" />
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="py-8 md:py-12 border-b border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl">{title}</h1>
            {subtitle && <p className="text-[var(--text-secondary)] mt-1 text-sm">{subtitle}</p>}
          </div>
          {children && <div className="flex items-center gap-3">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display font-semibold text-lg mb-2">{title}</h3>
      <p className="text-[var(--text-secondary)] text-sm max-w-xs mx-auto mb-6">{description}</p>
      {action}
    </div>
  );
}

export function StarRating({ rating, count, size = 'sm' }) {
  const starSize = size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(s => (
          <span key={s} className={`${starSize} ${s <= Math.round(rating) ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}`}>★</span>
        ))}
      </div>
      {count !== undefined && <span className="text-xs text-[var(--text-secondary)]">({count})</span>}
    </div>
  );
}
