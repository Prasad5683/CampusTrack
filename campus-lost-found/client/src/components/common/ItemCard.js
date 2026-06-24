import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiLocationMarker, HiClock, HiEye } from 'react-icons/hi';
import { FiBookmark } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

/* Category → colour mapping */
const CAT_COLOURS = {
  ELECTRONICS: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  BOOKS:       'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
  CLOTHING:    'bg-pink-50 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400',
  ACCESSORIES: 'bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400',
  DOCUMENTS:   'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
  KEYS:        'bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
  WALLET:      'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
  BAG:         'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400',
  SPORTS:      'bg-teal-50 text-teal-700 dark:bg-teal-900/20 dark:text-teal-400',
  STATIONERY:  'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-400',
  JEWELRY:     'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  OTHER:       'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const EMOJI = {
  ELECTRONICS:'📱', BOOKS:'📚', CLOTHING:'👕', ACCESSORIES:'⌚',
  DOCUMENTS:'📄',   KEYS:'🔑',  WALLET:'👛',   BAG:'🎒',
  SPORTS:'⚽',      STATIONERY:'✏️', JEWELRY:'💍', OTHER:'📦',
};

const ItemCard = ({ item, viewMode = 'grid' }) => {
  const path   = `/items/${item.itemType?.toLowerCase()}/${item.id}`;
  const isLost = item.itemType === 'LOST';
  const timeAgo = item.createdAt
    ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })
    : '';

  /* ── List row ── */
  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ x: 3 }}
        className="glass-card p-4 flex gap-4
                   hover:border-primary-200/50 dark:hover:border-primary-700/30
                   transition-all duration-200"
      >
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0
                        bg-gray-100 dark:bg-gray-800">
          {item.imageUrl
            ? <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-2xl">{EMOJI[item.category] ?? '📦'}</div>
          }
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <Link to={path}
                  className="font-semibold text-sm text-gray-900 dark:text-white
                             hover:text-primary-600 dark:hover:text-primary-400
                             truncate transition-colors">
              {item.title}
            </Link>
            <span className={`badge flex-shrink-0 text-2xs ${
              isLost
                ? 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/20 dark:text-red-400 dark:ring-red-800/30'
                : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:ring-emerald-800/30'
            }`}>
              {isLost ? 'Lost' : 'Found'}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{item.description}</p>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
            <span className="flex items-center gap-1"><HiLocationMarker />{item.location}</span>
            <span className="flex items-center gap-1"><HiClock />{timeAgo}</span>
            <span className="flex items-center gap-1"><HiEye />{item.viewCount ?? 0}</span>
          </div>
        </div>
      </motion.div>
    );
  }

  /* ── Grid card ── */
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="glass-card overflow-hidden group
                 hover:border-primary-200/50 dark:hover:border-primary-700/30
                 transition-all duration-300"
      style={{ boxShadow: 'var(--shadow-sm)' }}
    >
      {/* Image */}
      <div className="relative h-44 bg-gradient-to-br from-gray-100 to-gray-200
                      dark:from-gray-800 dark:to-gray-700 overflow-hidden">
        {item.imageUrl
          ? <img src={item.imageUrl} alt={item.title}
                 className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-5xl select-none">
              {EMOJI[item.category] ?? '📦'}
            </div>
        }

        {/* Type pill */}
        <div className="absolute top-3 left-3">
          <span className={`badge text-2xs font-bold shadow-sm ${
            isLost ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
          }`}>
            {isLost ? '🔍 Lost' : '✅ Found'}
          </span>
        </div>

        {/* Inactive overlay */}
        {item.status !== 'ACTIVE' && (
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px]
                          flex items-center justify-center">
            <span className="bg-white/95 text-gray-900 text-xs font-bold
                             px-3 py-1.5 rounded-full shadow">
              {item.status}
            </span>
          </div>
        )}

        {/* Bookmark — appears on hover */}
        <button
          className="absolute top-3 right-3 w-8 h-8 rounded-xl
                     bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm
                     flex items-center justify-center
                     text-gray-500 hover:text-primary-600
                     opacity-0 group-hover:opacity-100
                     transition-all duration-200 shadow-sm"
          aria-label="Bookmark"
        >
          <FiBookmark className="text-sm" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <Link to={path}
                className="font-semibold text-sm text-gray-900 dark:text-white
                           hover:text-primary-600 dark:hover:text-primary-400
                           line-clamp-1 transition-colors">
            {item.title}
          </Link>
          <span className={`badge text-2xs flex-shrink-0 ${CAT_COLOURS[item.category] ?? CAT_COLOURS.OTHER}`}>
            {item.category?.charAt(0) + item.category?.slice(1).toLowerCase()}
          </span>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 leading-relaxed">
          {item.description || 'No description provided'}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1 truncate max-w-[55%]">
            <HiLocationMarker className="text-primary-500 flex-shrink-0" />
            <span className="truncate">{item.location}</span>
          </span>
          <span className="flex items-center gap-1 flex-shrink-0">
            <HiClock className="flex-shrink-0" />{timeAgo}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3
                        border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary-500 to-violet-500
                            flex items-center justify-center text-white text-2xs font-bold flex-shrink-0">
              {item.createdBy?.name?.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[80px]">
              {item.createdBy?.name}
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <HiEye />{item.viewCount ?? 0}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ItemCard;
