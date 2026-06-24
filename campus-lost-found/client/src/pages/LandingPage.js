import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiSearch, HiUpload, HiCheckCircle, HiShieldCheck,
  HiBell, HiChat, HiStar, HiArrowRight, HiLightningBolt,
} from 'react-icons/hi';
import { FiArrowRight } from 'react-icons/fi';

/* ── Data ─────────────────────────────────────────────────── */
const STATS = [
  { value: '2,500+', label: 'Items Recovered', icon: '✅' },
  { value: '5,000+', label: 'Active Users',    icon: '👥' },
  { value: '98%',    label: 'Success Rate',    icon: '🎯' },
  { value: '24/7',   label: 'Support',         icon: '🛡️' },
];

const FEATURES = [
  { icon: HiSearch,      title: 'Smart Search',      color: 'from-blue-500 to-cyan-500',
    desc: 'AI-powered search to find your items quickly with intelligent category matching.' },
  { icon: HiUpload,      title: 'Easy Reporting',     color: 'from-violet-500 to-purple-500',
    desc: 'Report lost or found items in seconds with drag-and-drop photo upload.' },
  { icon: HiCheckCircle, title: 'Secure Claims',      color: 'from-emerald-500 to-teal-500',
    desc: 'Verified claim process with proof submission to ensure rightful return.' },
  { icon: HiChat,        title: 'Real-time Chat',     color: 'from-orange-500 to-red-500',
    desc: 'Connect directly with finders or reporters through encrypted messaging.' },
  { icon: HiBell,        title: 'Smart Alerts',       color: 'from-amber-500 to-orange-500',
    desc: 'Instant notifications when a matching item is reported on campus.' },
  { icon: HiShieldCheck, title: 'Secure & Private',   color: 'from-indigo-500 to-violet-500',
    desc: 'JWT authentication and BCrypt password hashing keep your data safe.' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma',  role: 'CSE, 3rd Year',  avatar: 'P', rating: 5,
    text: 'Found my laptop within 2 hours of reporting. Absolute lifesaver!' },
  { name: 'Rahul Verma',   role: 'Mech, 2nd Year', avatar: 'R', rating: 5,
    text: 'The AI matching suggested my lost wallet before I even searched for it.' },
  { name: 'Ananya Patel',  role: 'MBA Student',    avatar: 'A', rating: 5,
    text: 'Super easy to use. Reported a found item and the owner claimed it same day!' },
];

/* ── Small helpers ────────────────────────────────────────── */
const Stars = ({ count = 5 }) => (
  <div className="flex gap-0.5">
    {Array.from({ length: count }).map((_, i) => (
      <HiStar key={i} className="text-amber-400 text-sm" />
    ))}
  </div>
);

const inView = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 },
                 viewport: { once: true }, transition: { duration: .5, ease: [.16,1,.3,1] } };

/* ── Page ─────────────────────────────────────────────────── */
const LandingPage = () => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => (t + 1) % STATS.length), 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="overflow-x-hidden">

      {/* ══════════════ HERO ══════════════ */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 pb-16">

        {/* Background blobs */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px]
                          bg-primary-400/20 dark:bg-primary-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px]
                          bg-violet-400/20 dark:bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80
                          bg-purple-300/10 rounded-full blur-2xl" />
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-[.025]"
               style={{backgroundImage:'linear-gradient(#6366f1 1px,transparent 1px),linear-gradient(90deg,#6366f1 1px,transparent 1px)',backgroundSize:'60px 60px'}} />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .7, ease: [.16,1,.3,1] }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: .85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: .1 }}
              className="inline-flex items-center gap-2 mb-8
                         bg-primary-50 dark:bg-primary-900/30
                         text-primary-700 dark:text-primary-300
                         border border-primary-200 dark:border-primary-700/50
                         px-4 py-1.5 rounded-full text-sm font-medium"
            >
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              🎓 Campus Lost &amp; Found System
            </motion.div>

            {/* Headline */}
            <h1 className="text-[clamp(2.5rem,8vw,5rem)] font-extrabold
                           text-gray-900 dark:text-white leading-[1.1] mb-6">
              Never Lose{' '}
              <span className="gradient-text">Anything</span>
              <br />On Campus Again
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300
                          max-w-2xl mx-auto mb-10 leading-relaxed">
              The smartest way to report, find, and claim lost items.
              Powered by AI matching and real-time notifications.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
              <Link to="/register"
                    className="btn-primary px-7 py-3 text-base w-full sm:w-auto group">
                Get Started Free
                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/items/lost"
                    className="btn-secondary px-7 py-3 text-base w-full sm:w-auto">
                Browse Lost Items
              </Link>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: .3 + i * .08 }}
                  className="glass-card p-4 text-center hover:-translate-y-0.5 transition-transform"
                >
                  <div className="text-xl mb-1">{s.icon}</div>
                  <div className="text-xl font-bold gradient-text">{s.value}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════ FEATURES ══════════════ */}
      <section className="py-24 bg-slate-50 dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...inView} className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
              Everything you need
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A complete ecosystem for managing lost and found items on your campus.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                {...inView}
                transition={{ delay: i * .07, duration: .5, ease: [.16,1,.3,1] }}
                whileHover={{ y: -5 }}
                className="glass-card p-6 group cursor-default
                           hover:border-primary-200/50 dark:hover:border-primary-700/30"
              >
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${f.color}
                                 flex items-center justify-center mb-4 shadow-md
                                 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className="text-white text-xl" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...inView} className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-3">How it works</h2>
            <p className="text-gray-500 dark:text-gray-400">Three simple steps to reunite with your belongings.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line (desktop) */}
            <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-px bg-gradient-to-r from-primary-200 via-violet-300 to-primary-200 dark:from-primary-800 dark:via-violet-700 dark:to-primary-800" />

            {[
              { n: '01', title: 'Report',  emoji: '📝', desc: 'Submit your lost or found item with photos and exact location details.' },
              { n: '02', title: 'Match',   emoji: '🤖', desc: 'Our AI engine automatically pairs lost items with found reports.' },
              { n: '03', title: 'Reunite', emoji: '🎉', desc: 'Submit a verified claim with proof and collect your item safely.' },
            ].map((s, i) => (
              <motion.div key={s.n} {...inView}
                          transition={{ delay: i * .15, duration: .5, ease: [.16,1,.3,1] }}
                          className="flex flex-col items-center text-center gap-4">
                <div className="relative">
                  <div className="text-5xl float-animation">{s.emoji}</div>
                  <span className="absolute -top-2 -right-3 text-xs font-black gradient-text opacity-60">{s.n}</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section className="py-24 bg-slate-50 dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...inView} className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-3">Loved by students</h2>
            <p className="text-gray-500 dark:text-gray-400">Real stories from the campus community.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} {...inView}
                          transition={{ delay: i * .1, duration: .5 }}
                          className="glass-card p-6 flex flex-col gap-4">
                <Stars count={t.rating} />
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed flex-1">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-violet-500
                                  flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ CTA BANNER ══════════════ */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            {...inView}
            className="relative overflow-hidden rounded-3xl
                       bg-gradient-to-br from-primary-600 via-violet-600 to-purple-700
                       p-12 sm:p-16 text-center"
          >
            {/* Decoration */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-purple-300/10 rounded-full blur-3xl" />
            <div className="absolute inset-0 opacity-10"
                 style={{backgroundImage:'linear-gradient(rgba(255,255,255,.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.3) 1px,transparent 1px)',backgroundSize:'30px 30px'}} />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/20 border border-white/30
                              px-3 py-1 rounded-full text-sm text-white/90 font-medium mb-6">
                <HiLightningBolt /> Join 5,000+ students
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 leading-tight">
                Ready to find what's lost?
              </h2>
              <p className="text-white/75 text-lg mb-8 max-w-xl mx-auto">
                Start for free. No credit card required.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-primary-700
                           font-bold text-base px-8 py-3.5 rounded-xl shadow-xl
                           hover:bg-white/95 hover:scale-105 active:scale-95
                           transition-all duration-200 group"
              >
                Get Started Free
                <HiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
