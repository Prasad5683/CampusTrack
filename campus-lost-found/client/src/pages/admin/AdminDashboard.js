import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiUsers, HiSearch, HiCheckCircle, HiClipboardList,
  HiTrendingUp, HiEye, HiShieldCheck, HiLightningBolt,
} from 'react-icons/hi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { dashboardAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

/* Palette for charts */
const CHART_COLORS = ['#6366f1','#8b5cf6','#ec4899','#f97316','#10b981','#ef4444'];

/* ── Custom Tooltip ─────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 shadow-xl">
      {label && <p className="text-xs text-gray-400 mb-1.5">{label}</p>}
      {payload.map(p => (
        <p key={p.name} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

/* ── Stat Card ──────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, gradient, change, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: .4, ease: [.16,1,.3,1] }}
    className="glass-card p-5 flex flex-col gap-3 hover:-translate-y-0.5 transition-all duration-300"
  >
    <div className="flex items-center justify-between">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient}
                       flex items-center justify-center shadow-md flex-shrink-0`}>
        <Icon className="text-white text-lg" />
      </div>
      {change && (
        <span className="flex items-center gap-1 text-xs font-semibold
                         text-emerald-600 dark:text-emerald-400
                         bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
          <HiTrendingUp /> {change}
        </span>
      )}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">{value ?? 0}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  </motion.div>
);

/* ── Recent item row ─────────────────────────────────────────── */
const ItemRow = ({ item, emoji, emojiClass }) => (
  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl
                  hover:bg-gray-50 dark:hover:bg-gray-800/60
                  transition-colors duration-100">
    <div className={`w-9 h-9 rounded-xl ${emojiClass}
                     flex items-center justify-center text-base flex-shrink-0`}>
      {emoji}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
      <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
        {item.location} · {item.category}
      </p>
    </div>
    <span className={item.status === 'ACTIVE' ? 'status-active' : 'status-claimed'}>
      {item.status}
    </span>
  </div>
);

/* ── Page ───────────────────────────────────────────────────── */
const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    dashboardAPI.getAdminDashboard()
      .then(r => setDashboard(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading admin dashboard…" />;

  const categoryData = dashboard?.categoryDistribution
    ? Object.entries(dashboard.categoryDistribution)
        .map(([name, value]) => ({ name: name.charAt(0) + name.slice(1).toLowerCase(), value }))
        .filter(d => d.value > 0)
    : [];

  const stats = [
    { icon: HiUsers,        label: 'Total Users',     value: dashboard?.totalUsers,      gradient: 'from-blue-500 to-cyan-500',     change: '+12%', delay: .04 },
    { icon: HiSearch,       label: 'Lost Items',      value: dashboard?.totalLostItems,  gradient: 'from-rose-500 to-orange-500',   delay: .08 },
    { icon: HiCheckCircle,  label: 'Found Items',     value: dashboard?.totalFoundItems, gradient: 'from-emerald-500 to-teal-500',  delay: .12 },
    { icon: HiClipboardList,label: 'Total Claims',    value: dashboard?.totalClaims,     gradient: 'from-violet-500 to-purple-500', delay: .16 },
    { icon: HiShieldCheck,  label: 'Pending Claims',  value: dashboard?.pendingClaims,   gradient: 'from-amber-500 to-orange-500',  delay: .20 },
    { icon: HiCheckCircle,  label: 'Resolved Items',  value: dashboard?.resolvedItems,   gradient: 'from-teal-500 to-emerald-500',  delay: .24 },
    { icon: HiEye,          label: 'Active Items',    value: dashboard?.activeItems,     gradient: 'from-indigo-500 to-violet-500', delay: .28 },
    { icon: HiLightningBolt,label: 'Success Rate',    value: '98%',                      gradient: 'from-pink-500 to-rose-500',     delay: .32 },
  ];

  return (
    <div className="page-container max-w-7xl">

      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="section-subtitle">System overview &amp; analytics</p>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Monthly Bar Chart */}
        <div className="glass-card p-6">
          <h3 className="section-title mb-5">Monthly Activity</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dashboard?.monthlyStats || []} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor"
                             className="text-gray-100 dark:text-gray-800" opacity={1} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="lostItems"     name="Lost"     fill="#ef4444" radius={[5,5,0,0]} />
              <Bar dataKey="foundItems"    name="Found"    fill="#10b981" radius={[5,5,0,0]} />
              <Bar dataKey="resolvedItems" name="Resolved" fill="#6366f1" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Donut */}
        <div className="glass-card p-6">
          <h3 className="section-title mb-5">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={categoryData.slice(0, 6)}
                cx="50%" cy="50%"
                innerRadius={58} outerRadius={96}
                paddingAngle={4}
                dataKey="value"
                strokeWidth={0}
              >
                {categoryData.slice(0, 6).map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend
                formatter={(v) => (
                  <span className="text-xs text-gray-600 dark:text-gray-400">{v}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Recent Items ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Recent Lost Items</h3>
          <div className="space-y-1">
            {(dashboard?.recentLostItems || []).slice(0, 5).map(item => (
              <ItemRow key={item.id} item={item} emoji="🔍"
                       emojiClass="bg-red-50 dark:bg-red-900/20" />
            ))}
            {!dashboard?.recentLostItems?.length && (
              <p className="text-sm text-gray-400 text-center py-4">No recent items</p>
            )}
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Recent Found Items</h3>
          <div className="space-y-1">
            {(dashboard?.recentFoundItems || []).slice(0, 5).map(item => (
              <ItemRow key={item.id} item={item} emoji="✅"
                       emojiClass="bg-emerald-50 dark:bg-emerald-900/20" />
            ))}
            {!dashboard?.recentFoundItems?.length && (
              <p className="text-sm text-gray-400 text-center py-4">No recent items</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
