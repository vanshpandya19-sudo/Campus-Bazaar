import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[var(--bg-primary)] flex items-center justify-center z-50">
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40"
        >
          <ShoppingBag size={32} className="text-white" />
        </motion.div>
        <div className="text-center">
          <p className="font-display font-bold text-xl gradient-text">CampusBazaar AI</p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Loading your marketplace...</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <motion.div key={i} animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              className="w-2 h-2 bg-indigo-500 rounded-full" />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
