import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiSearch, HiClipboardList, HiTrendingUp, HiStar,
  HiEye, HiPlus, HiCollection, HiChat,
} from 'react-icons/hi';
import { FiArrowUpRight } from 'react-icons/fi';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ItemCard from '../../components/common/ItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

/* ── Stat Card ────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, gradient, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: .4, ease: [.16,1,.3,1] }}
    className="glass-card p-5 flex items-start gap-4 hover:-translate-y-0.5 transition-transform duration-300"
  >
    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient}
                     flex items-center justify-center flex-shrink-0 shadow-md`}>
      <Icon className="text-white text-xl" />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">{value ?? 0}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{label}</p>
    </div>
  </motion.div>
);

/* ── Quick Action ─────────────────────────────────────────── */
const QuickAction = ({ emoji, label, href, gradient }) => (
  <Link to={href}>
    <motion.div
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: .97 }}
      className="glass-card p-4 flex flex-col items-center gap-2.5 cursor-pointer
                 hover:border-primary-200/60 dark:hover:border-primary-700/40
                 transition-all duration-200"
    >
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient}
                       flex items-center justify-center text-2xl shadow-md`}>
        {emoji}
      </div>
      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">
        {label}
      </span>
    </motion.div>
  </Link>
);

/* ── Section header ───────────────────────────────────────── */
const SectionHead = ({ title, linkTo, linkLabel = 'View all' }) => (
  <div className="flex items-center justify-between mb-4">
    <h2 className="section-title">{title}</h2>
    {linkTo && (
      <Link to={linkTo}
            className="text-xs font-semibold text-primary-600 dark:text-primary-400
                       hover:underline flex items-center gap-1">
        {linkLabel} <FiArrowUpRight />
      </Link>
    )}
  </div>
);

/* ── Page ─────────────────────────────────────────────────── */
const DashboardPage = () => {
  const { user }           = useAuth();
  const [data, setData]    = useState(null);
  const [loading, setLoad] = useState(true);

  useEffect(() => {
    dashboardAPI.getUserDashboard()
      .then(r => setData(r.data.data))
      .catch(console.error)
      .finally(() => setLoad(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading your dashboard…" />;

  const stats = [
    { icon: HiSearch,        label: 'Lost Items Reported',  value: data?.myLostItems,    gradient: 'from-rose-500 to-orange-500',  delay: .05 },
    { icon: HiEye,           label: 'Found Items Reported', value: data?.myFoundItems,   gradient: 'from-emerald-500 to-teal-500', delay: .10 },
    { icon: HiClipboardList, label: 'Total Claims',         value: data?.myClaims,       gradient: 'from-blue-500 to-cyan-500',   delay: .15 },
    { icon: HiTrendingUp,    label: 'Pending Claims',       value: data?.myPendingClaims,gradient: 'from-violet-500 to-purple-500',delay: .20 },
  ];

  const actions = [
    { emoji: '📝', label: 'Report Lost',    href: '/dashboard/upload?type=lost',  gradient: 'from-rose-400 to-orange-400'  },
    { emoji: '✅', label: 'Report Found',   href: '/dashboard/upload?type=found', gradient: 'from-emerald-400 to-teal-400' },
    { emoji: '🔍', label: 'Browse Items',   href: '/items/lost',                  gradient: 'from-blue-400 to-cyan-400'    },
    { emoji: '💬', label: 'Messages',       href: '/dashboard/chat',              gradient: 'from-violet-400 to-purple-400'},
  ];

  return (
    <div className="page-container max-w-6xl">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Dashboard</h1>
          <p className="section-subtitle">Track your lost &amp; found activity</p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl
                        bg-amber-50 dark:bg-amber-900/20
                        border border-amber-200/60 dark:border-amber-700/30">
          <HiStar className="text-amber-500 text-base" />
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            {user?.reputationScore ?? 0} pts
          </span>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <SectionHead title="Quick Actions" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {actions.map(a => <QuickAction key={a.label} {...a} />)}
        </div>
      </div>

      {/* ── Recent Lost Items ── */}
      {data?.recentLostItems?.length > 0 && (
        <div>
          <SectionHead title="My Recent Lost Items" linkTo="/items/lost" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.recentLostItems.slice(0, 3).map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* ── Recent Found Items ── */}
      {data?.recentFoundItems?.length > 0 && (
        <div>
          <SectionHead title="My Recent Found Items" linkTo="/items/found" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.recentFoundItems.slice(0, 3).map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {!data?.recentLostItems?.length && !data?.recentFoundItems?.length && (
        <motion.div
          initial={{ opacity: 0, scale: .96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-12 text-center"
        >
          <div className="text-6xl mb-5 float-animation inline-block">🎒</div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No activity yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">
            Start by reporting a lost or found item and help your campus community.
          </p>
          <Link to="/dashboard/upload" className="btn-primary inline-flex">
            <HiPlus className="text-base" /> Report an Item
          </Link>
        </motion.div>
      )}
    </div>
  );
};

export default DashboardPage;
