import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiSun, FiMoon, FiBell } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

/* Derives a human-readable page title from the current path */
const getPageTitle = (pathname) => {
  const map = {
    '/dashboard':               'Dashboard',
    '/dashboard/upload':        'Report Item',
    '/dashboard/claims':        'My Claims',
    '/dashboard/chat':          'Messages',
    '/dashboard/notifications': 'Notifications',
    '/dashboard/profile':       'My Profile',
    '/admin':                   'Admin Dashboard',
    '/admin/users':             'User Management',
    '/admin/items':             'Item Moderation',
    '/admin/claims':            'Claims',
  };
  return map[pathname] ?? 'Dashboard';
};

const DashboardNavbar = ({ onMenuClick }) => {
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount }         = useNotifications();
  const { user }                = useAuth();
  const location                = useLocation();
  const pageTitle               = getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-20
                       bg-white/80 dark:bg-gray-950/80
                       backdrop-blur-xl
                       border-b border-gray-100 dark:border-gray-800/80
                       h-14 px-4 md:px-6
                       flex items-center justify-between gap-4">

      {/* ── Left ── */}
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMenuClick} className="btn-icon lg:hidden flex-shrink-0">
          <FiMenu className="text-lg" />
        </button>

        {/* Page title */}
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {pageTitle}
          </h1>
          <p className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">
            Hi, <span className="text-primary-600 dark:text-primary-400 font-medium">
              {user?.name?.split(' ')[0]}
            </span> 👋
          </p>
        </div>
      </div>

      {/* ── Right ── */}
      <div className="flex items-center gap-1.5 flex-shrink-0">

        {/* Theme toggle */}
        <button onClick={toggleTheme} className="btn-icon" aria-label="Toggle theme">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? 'sun' : 'moon'}
              initial={{ rotate: -60, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 60, opacity: 0 }}
              transition={{ duration: .18 }}
            >
              {isDark ? <FiSun className="text-base" /> : <FiMoon className="text-base" />}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Notifications */}
        <Link
          to="/dashboard/notifications"
          className="btn-icon relative"
          aria-label="Notifications"
        >
          <FiBell className="text-base" />
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-0.5 -right-0.5
                           min-w-[1rem] h-4 px-1
                           flex items-center justify-center
                           bg-red-500 text-white text-2xs font-bold
                           rounded-full pulse-ring"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>

        {/* Avatar */}
        <Link to="/dashboard/profile" className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full overflow-hidden
                          ring-2 ring-primary-400/50
                          hover:ring-primary-500 transition-all duration-200">
            {user?.profileImage
              ? <img src={user.profileImage} alt={user?.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-gradient-to-br from-primary-500 to-violet-500
                                flex items-center justify-center text-white text-xs font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
            }
          </div>
        </Link>
      </div>
    </header>
  );
};

export default DashboardNavbar;
