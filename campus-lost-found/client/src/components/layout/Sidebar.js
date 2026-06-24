import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiAcademicCap, HiHome, HiSearch, HiUpload, HiClipboardList,
  HiChat, HiBell, HiUser, HiUsers, HiShieldCheck, HiChartBar, HiX,
} from 'react-icons/hi';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

const userLinks = [
  { icon: HiHome,          label: 'Dashboard',    href: '/dashboard',               end: true  },
  { icon: HiSearch,        label: 'Lost Items',   href: '/items/lost'               },
  { icon: HiSearch,        label: 'Found Items',  href: '/items/found'              },
  { icon: HiUpload,        label: 'Report Item',  href: '/dashboard/upload'         },
  { icon: HiClipboardList, label: 'My Claims',    href: '/dashboard/claims'         },
  { icon: HiChat,          label: 'Messages',     href: '/dashboard/chat'           },
  { icon: HiBell,          label: 'Notifications',href: '/dashboard/notifications', badge: true },
  { icon: HiUser,          label: 'Profile',      href: '/dashboard/profile'        },
];

const adminLinks = [
  { icon: HiChartBar,     label: 'Dashboard', href: '/admin',        end: true },
  { icon: HiUsers,        label: 'Users',     href: '/admin/users'             },
  { icon: HiShieldCheck,  label: 'Items',     href: '/admin/items'             },
  { icon: HiClipboardList,label: 'Claims',    href: '/admin/claims'            },
];

const SidebarContent = ({ isAdmin, onClose, user, unreadCount, handleLogout }) => {
  const links = isAdmin ? adminLinks : userLinks;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-950 border-r border-gray-100 dark:border-gray-800/80">

      {/* ── Brand ── */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-accent-purple flex items-center justify-center shadow-glow">
            <HiAcademicCap className="text-white text-lg" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 dark:text-white tracking-tight">CampusFind</p>
            <p className="text-2xs text-gray-400 dark:text-gray-500">{isAdmin ? 'Admin Panel' : 'Student Portal'}</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-icon lg:hidden">
          <HiX className="text-lg" />
        </button>
      </div>

      {/* ── User chip ── */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-primary-400/40 flex-shrink-0">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user?.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-xs font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate leading-tight">{user?.name}</p>
            <p className="text-2xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <span className={`badge text-2xs flex-shrink-0 ${
            isAdmin ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
          }`}>
            {isAdmin ? 'Admin' : 'User'}
          </span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto space-y-0.5">
        {links.map(link => (
          <NavLink
            key={link.href}
            to={link.href}
            end={link.end}
            className={({ isActive }) =>
              isActive ? 'nav-link-active' : 'nav-link'
            }
          >
            {({ isActive }) => (
              <>
                <link.icon className={`text-lg flex-shrink-0 ${isActive ? 'text-white' : ''}`} />
                <span className="flex-1 truncate">{link.label}</span>
                {link.badge && unreadCount > 0 && (
                  <span className="flex-shrink-0 min-w-[1.25rem] h-5 flex items-center justify-center bg-red-500 text-white text-2xs font-bold rounded-full px-1">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Logout ── */}
      <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800/80">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium
                     text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20
                     transition-all duration-150"
        >
          <FiLogOut className="text-lg" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

const Sidebar = ({ isAdmin, isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { unreadCount }  = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };
  const props = { isAdmin, onClose, user, unreadCount, handleLogout };

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:flex fixed inset-y-0 left-0 w-60 z-30 flex-col">
        <SidebarContent {...props} />
      </div>

      {/* Mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="lg:hidden fixed inset-y-0 left-0 w-64 z-30 flex flex-col shadow-overlay"
          >
            <SidebarContent {...props} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
