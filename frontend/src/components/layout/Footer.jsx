import { Link } from 'react-router-dom';
import { ShoppingBag, Github, Twitter, Instagram, Mail, Heart } from 'lucide-react';

const footerLinks = {
  Marketplace: [
    { label: 'Browse All', to: '/marketplace' },
    { label: 'Books & Notes', to: '/marketplace?category=Books' },
    { label: 'Electronics', to: '/marketplace?category=Electronics' },
    { label: 'Sell a Product', to: '/sell' },
  ],
  Features: [
    { label: 'AI Assistant', to: '/ai-assistant' },
    { label: 'Price Estimator', to: '/ai-assistant?tab=price' },
    { label: 'Scam Detector', to: '/ai-assistant?tab=scam' },
    { label: 'AI Chatbot', to: '/ai-assistant?tab=chat' },
  ],
  Account: [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'My Listings', to: '/my-listings' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Messages', to: '/messages' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
                <ShoppingBag size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-lg gradient-text">CampusBazaar AI</span>
            </Link>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xs">
              The smart student marketplace. Buy, sell, rent, and exchange within your college community — powered by AI.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[
                { icon: <Github size={18} />, href: '#', label: 'GitHub' },
                { icon: <Twitter size={18} />, href: '#', label: 'Twitter' },
                { icon: <Instagram size={18} />, href: '#', label: 'Instagram' },
                { icon: <Mail size={18} />, href: 'mailto:hello@campusbazaar.ai', label: 'Email' },
              ].map((s) => (
                <a key={s.label} href={s.href} aria-label={s.label}
                  className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-sm mb-3">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to}
                      className="text-sm text-[var(--text-secondary)] hover:text-indigo-500 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-secondary)]">
            © {new Date().getFullYear()} CampusBazaar AI. All rights reserved.
          </p>
          <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
            Made with <Heart size={12} className="text-red-500 fill-red-500" /> for college students
          </p>
        </div>
      </div>
    </footer>
  );
}
