import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, ShoppingBag } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-primary)]">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
            <ShoppingBag size={20} className="text-white" />
          </div>
          <span className="font-display font-bold text-lg gradient-text">CampusBazaar AI</span>
        </div>
        {sent ? (
          <div className="text-center card p-10">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail size={28} className="text-green-500" />
            </div>
            <h2 className="font-display font-bold text-2xl mb-2">Check Your Email</h2>
            <p className="text-[var(--text-secondary)] text-sm mb-6">We've sent a password reset link to <strong>{email}</strong>. Check your inbox and spam folder.</p>
            <Link to="/login" className="btn-primary inline-flex items-center gap-2"><ArrowLeft size={16} /> Back to Login</Link>
          </div>
        ) : (
          <>
            <h1 className="font-display font-bold text-3xl mb-2">Forgot Password?</h1>
            <p className="text-[var(--text-secondary)] text-sm mb-8">No worries! Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input type="email" required placeholder="you@college.edu" value={email} onChange={e => setEmail(e.target.value)} className="input pl-10" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 disabled:opacity-60">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <Link to="/login" className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-indigo-500 mt-6 justify-center">
              <ArrowLeft size={15} /> Back to Login
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}
