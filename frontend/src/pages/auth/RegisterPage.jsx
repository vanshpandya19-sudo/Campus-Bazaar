import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ShoppingBag, User, Mail, Lock, GraduationCap, ArrowRight, Check } from 'lucide-react';
import { register } from '../../store/slices/authSlice';

const PERKS = ['Free forever', 'AI-powered tools', 'Secure messaging', '200+ colleges'];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    const res = await dispatch(register(form));
    if (res.meta.requestStatus === 'fulfilled') navigate('/dashboard');
  };

  const up = (field, val) => setForm(f => ({ ...f, [field]: val }));

  return (
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 items-center justify-center p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent)]" />
        <div className="relative text-white text-center max-w-sm">
          <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 6, repeat: Infinity }}
            className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/20 shadow-2xl">
            <GraduationCap size={40} />
          </motion.div>
          <h2 className="font-display font-bold text-3xl mb-3">Join Your Campus Bazaar</h2>
          <p className="text-indigo-200 mb-10">Connect with thousands of students. Buy smart, sell fast, trade safely.</p>
          <div className="space-y-3">
            {PERKS.map(p => (
              <div key={p} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
                <div className="w-6 h-6 bg-green-400 rounded-full flex items-center justify-center shrink-0">
                  <Check size={13} className="text-white" />
                </div>
                <span className="text-sm font-medium">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[var(--bg-primary)]">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">CampusBazaar AI</span>
          </div>

          <h1 className="font-display font-bold text-3xl mb-2">Create Account</h1>
          <p className="text-[var(--text-secondary)] text-sm mb-8">Join 10,000+ students on CampusBazaar AI</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name</label>
              <div className="relative">
                <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input type="text" required placeholder="Rahul Sharma" value={form.name}
                  onChange={e => up('name', e.target.value)}
                  className={`input pl-10 ${errors.name ? 'border-red-400' : ''}`} />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5">College Email</label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input type="email" required placeholder="you@iit.ac.in" value={form.email}
                  onChange={e => up('email', e.target.value)}
                  className={`input pl-10 ${errors.email ? 'border-red-400' : ''}`} />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* College */}
            <div>
              <label className="block text-sm font-medium mb-1.5">College / University <span className="text-[var(--text-secondary)] font-normal">(optional)</span></label>
              <div className="relative">
                <GraduationCap size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input type="text" placeholder="IIT Delhi" value={form.college}
                  onChange={e => up('college', e.target.value)}
                  className="input pl-10" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input type={showPass ? 'text' : 'password'} required placeholder="Min 8 characters" value={form.password}
                  onChange={e => up('password', e.target.value)}
                  className={`input pl-10 pr-11 ${errors.password ? 'border-red-400' : ''}`} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              {/* Strength bar */}
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4].map(lvl => (
                    <div key={lvl} className={`h-1 flex-1 rounded-full transition-colors ${form.password.length >= lvl * 3 ? lvl <= 2 ? 'bg-red-400' : lvl === 3 ? 'bg-amber-400' : 'bg-green-400' : 'bg-[var(--bg-tertiary)]'}`} />
                  ))}
                </div>
              )}
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              By signing up you agree to our{' '}
              <a href="#" className="text-indigo-500 hover:underline">Terms of Service</a> and{' '}
              <a href="#" className="text-indigo-500 hover:underline">Privacy Policy</a>.
            </p>

            <button type="submit" disabled={loading}
              className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Create Account <ArrowRight size={17} /></>}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-secondary)] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-500 font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
