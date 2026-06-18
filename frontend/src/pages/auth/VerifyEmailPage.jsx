import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, ShoppingBag } from 'lucide-react';
import api from '../../utils/api';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-primary)]">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md text-center card p-10">
        {status === 'loading' && <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />}
        {status === 'success' && <>
          <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
          <h2 className="font-display font-bold text-2xl mb-2">Email Verified! 🎉</h2>
          <p className="text-[var(--text-secondary)] mb-6">Your email has been successfully verified. You now have full access to CampusBazaar AI.</p>
          <Link to="/dashboard" className="btn-primary inline-flex">Go to Dashboard</Link>
        </>}
        {status === 'error' && <>
          <XCircle size={56} className="text-red-500 mx-auto mb-4" />
          <h2 className="font-display font-bold text-2xl mb-2">Verification Failed</h2>
          <p className="text-[var(--text-secondary)] mb-6">The link is invalid or has expired. Please request a new verification email.</p>
          <Link to="/login" className="btn-primary inline-flex">Back to Login</Link>
        </>}
      </motion.div>
    </div>
  );
}
