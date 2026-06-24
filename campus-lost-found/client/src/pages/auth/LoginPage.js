import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { HiAcademicCap, HiSparkles } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';

/* Stat pill shown on the decorative left panel */
const Stat = ({ value, label }) => (
  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-center">
    <p className="text-xl font-bold text-white">{value}</p>
    <p className="text-xs text-white/70 mt-0.5">{label}</p>
  </div>
);

const LoginPage = () => {
  const [form, setForm]               = useState({ email: '', password: '' });
  const [showPassword, setShowPwd]    = useState(false);
  const [loading, setLoading]         = useState(false);
  const [errors, setErrors]           = useState({});
  const { login }  = useAuth();
  const navigate   = useNavigate();

  /* ── Validation (logic unchanged) ── */
  const validate = () => {
    const e = {};
    if (!form.email)                          e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email  = 'Invalid email';
    if (!form.password)                       e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const result = await login(form);
    setLoading(false);
    if (result.success) {
      navigate(result.user?.role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    }
  };

  const set = (field) => (ev) => {
    setForm(p => ({ ...p, [field]: ev.target.value }));
    setErrors(p => ({ ...p, [field]: '' }));
  };

  return (
    <div className="min-h-screen flex">

      {/* ══════ Left decorative panel ══════ */}
      <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden
                      bg-gradient-to-br from-primary-600 via-violet-600 to-purple-700
                      items-center justify-center p-14 flex-col">
        {/* Blurred blobs */}
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-10"
             style={{backgroundImage:'linear-gradient(rgba(255,255,255,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.2) 1px,transparent 1px)',backgroundSize:'40px 40px'}} />

        <div className="relative z-10 text-center max-w-sm">
          {/* Logo */}
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30
                          flex items-center justify-center mx-auto mb-8 shadow-xl">
            <HiAcademicCap className="text-white text-3xl" />
          </div>

          <h2 className="text-4xl font-extrabold text-white mb-3 leading-tight">
            Welcome back!
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-10">
            Sign in to manage your lost & found items and reconnect with your campus community.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Stat value="2,500+" label="Items Recovered" />
            <Stat value="5,000+" label="Active Students" />
            <Stat value="98%"    label="Success Rate"    />
            <Stat value="24/7"   label="Support"         />
          </div>
        </div>
      </div>

      {/* ══════ Right form panel ══════ */}
      <div className="flex-1 flex items-center justify-center px-6 py-12
                      bg-slate-50 dark:bg-[#0a0f1e]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .45, ease: [.16,1,.3,1] }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-violet-600
                            flex items-center justify-center shadow-glow">
              <HiAcademicCap className="text-white text-lg" />
            </div>
            <span className="font-bold text-lg gradient-text">CampusFind</span>
          </div>

          {/* Card */}
          <div className="glass-card p-8">

            {/* Header */}
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sign in</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                New here?{' '}
                <Link to="/register" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
                  Create a free account
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              {/* Email */}
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@university.edu"
                    autoComplete="email"
                    className={`input-field pl-10 ${errors.email ? 'error' : ''}`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Password</label>
                  <Link to="/forgot-password"
                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={`input-field pl-10 pr-10 ${errors.password ? 'error' : ''}`}
                  />
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 btn-icon w-6 h-6">
                    {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                      className="btn-primary w-full py-3 mt-2 text-sm group">
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign In
                    <FiArrowRight className="ml-auto group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20
                            border border-primary-100 dark:border-primary-800/40">
              <p className="text-xs font-semibold text-primary-700 dark:text-primary-300 mb-1.5 flex items-center gap-1">
                <HiSparkles /> Demo Credentials
              </p>
              <p className="text-xs text-primary-600 dark:text-primary-400 font-mono">
                demo@campus.edu / demo1234
              </p>
              <p className="text-xs text-primary-600 dark:text-primary-400 font-mono mt-0.5">
                admin@campus.edu / admin1234
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
