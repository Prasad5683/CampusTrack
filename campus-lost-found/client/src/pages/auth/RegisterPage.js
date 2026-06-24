import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { HiAcademicCap } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';

/* Reusable form field — keeps all logic + structure, only styling upgraded */
const Field = ({ name, label, type = 'text', icon: Icon, placeholder, required,
                 value, onChange, error, showPwd, onTogglePwd }) => {
  const isPassword = type === 'password';
  return (
    <div>
      <label className="label">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
        <input
          type={isPassword ? (showPwd ? 'text' : 'password') : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={type === 'email' ? 'email' : isPassword ? 'new-password' : 'off'}
          className={`input-field pl-10 ${isPassword ? 'pr-10' : ''} ${error ? 'error' : ''}`}
        />
        {isPassword && (
          <button type="button" onClick={onTogglePwd}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 btn-icon w-6 h-6">
            {showPwd ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phoneNumber: '', department: '', studentId: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [errors, setErrors]             = useState({});
  const { register } = useAuth();
  const navigate     = useNavigate();

  /* ── Validation (logic unchanged) ── */
  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 2)          e.name            = 'Name must be at least 2 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email       = 'Valid email is required';
    if (!form.password || form.password.length < 8)  e.password        = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword)       e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const { confirmPassword, ...registerData } = form;
    const result = await register(registerData);
    setLoading(false);
    if (result.success) navigate('/dashboard');
  };

  const set = (field) => (ev) => {
    setForm(p => ({ ...p, [field]: ev.target.value }));
    setErrors(p => ({ ...p, [field]: '' }));
  };

  const fieldProps = (name, type = 'text') => ({
    name, type, value: form[name], onChange: set(name), error: errors[name],
    showPwd: showPassword, onTogglePwd: () => setShowPassword(p => !p),
  });

  return (
    <div className="min-h-screen flex">

      {/* ══════ Left panel ══════ */}
      <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden
                      bg-gradient-to-br from-violet-600 via-primary-600 to-indigo-700
                      items-center justify-center p-14 flex-col">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-10"
             style={{backgroundImage:'linear-gradient(rgba(255,255,255,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.2) 1px,transparent 1px)',backgroundSize:'40px 40px'}} />

        <div className="relative z-10 text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30
                          flex items-center justify-center mx-auto mb-8 shadow-xl">
            <HiAcademicCap className="text-white text-3xl" />
          </div>
          <h2 className="text-4xl font-extrabold text-white mb-3">Join CampusFind</h2>
          <p className="text-white/70 text-base leading-relaxed">
            Become part of a community that helps each other find lost belongings on campus.
          </p>

          {/* Steps */}
          <div className="mt-10 space-y-3 text-left">
            {[
              ['📝', 'Report your item in seconds'],
              ['🤖', 'AI matches it automatically'],
              ['🎉', 'Claim and reunite!'],
            ].map(([icon, text]) => (
              <div key={text} className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-xl px-4 py-2.5">
                <span className="text-lg">{icon}</span>
                <span className="text-sm text-white/80 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════ Right form panel ══════ */}
      <div className="flex-1 flex items-center justify-center px-6 py-12
                      bg-slate-50 dark:bg-[#0a0f1e] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .45, ease: [.16,1,.3,1] }}
          className="w-full max-w-[440px] py-6"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-violet-600
                            flex items-center justify-center shadow-glow">
              <HiAcademicCap className="text-white text-lg" />
            </div>
            <span className="font-bold text-lg gradient-text">CampusFind</span>
          </div>

          <div className="glass-card p-8">
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create account</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Already a member?{' '}
                <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              <Field {...fieldProps('name')}            label="Full Name"      icon={FiUser} placeholder="Jane Doe"            required />
              <Field {...fieldProps('email','email')}   label="Email Address"  icon={FiMail} placeholder="you@university.edu" required />
              <Field {...fieldProps('password','password')}        label="Password"       icon={FiLock} placeholder="Min. 8 characters" required />
              <Field {...fieldProps('confirmPassword','password')} label="Confirm Password" icon={FiLock} placeholder="Repeat password"   required />

              {/* Department + Student ID side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Department</label>
                  <input type="text" value={form.department} onChange={set('department')}
                         placeholder="e.g. CSE" className="input-field" />
                </div>
                <div>
                  <label className="label">Student ID</label>
                  <input type="text" value={form.studentId} onChange={set('studentId')}
                         placeholder="2021CS001" className="input-field" />
                </div>
              </div>

              <button type="submit" disabled={loading}
                      className="btn-primary w-full py-3 mt-2 text-sm group">
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create Account
                    <FiArrowRight className="ml-auto group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>

              <p className="text-xs text-gray-400 dark:text-gray-500 text-center leading-relaxed">
                By signing up you agree to our{' '}
                <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">Terms</a>
                {' '}&amp;{' '}
                <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">Privacy Policy</a>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
