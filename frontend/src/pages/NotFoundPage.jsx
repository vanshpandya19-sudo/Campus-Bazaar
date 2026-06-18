import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
        <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 4, repeat: Infinity }}
          className="text-8xl mb-6">🎒</motion.div>
        <h1 className="font-display font-bold text-7xl gradient-text mb-2">404</h1>
        <h2 className="font-display font-bold text-2xl mb-3">Page Not Found</h2>
        <p className="text-[var(--text-secondary)] mb-8">Looks like this page wandered off campus. Let's get you back to the marketplace!</p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link to="/" className="btn-primary flex items-center justify-center gap-2"><Home size={18} /> Go Home</Link>
          <Link to="/marketplace" className="btn-secondary flex items-center justify-center gap-2"><ShoppingBag size={18} /> Browse Marketplace</Link>
        </div>
      </motion.div>
    </div>
  );
}
