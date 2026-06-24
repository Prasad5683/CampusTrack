import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi';

const CATEGORIES = [
  'ALL','ELECTRONICS','BOOKS','CLOTHING','ACCESSORIES',
  'DOCUMENTS','KEYS','WALLET','BAG','SPORTS','STATIONERY','JEWELRY','OTHER',
];

const STATUSES  = ['ALL','ACTIVE','CLAIMED','RESOLVED'];

const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'Newest first'  },
  { value: 'createdAt_asc',  label: 'Oldest first'  },
  { value: 'viewCount_desc', label: 'Most viewed'   },
  { value: 'title_asc',      label: 'Title A → Z'   },
];

/* Category pill */
const Pill = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border
                transition-all duration-150 ${
      active
        ? 'bg-primary-600 border-primary-600 text-white shadow-glow'
        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400 hover:text-primary-600'
    }`}
  >
    {label === 'ALL' ? 'All' : label.charAt(0) + label.slice(1).toLowerCase()}
  </button>
);

const SearchFilter = ({ onSearch, onFilter, initialValues = {} }) => {
  const [keyword, setKeyword]     = useState(initialValues.keyword  || '');
  const [showFilters, setFilters] = useState(false);
  const [filters, setF]           = useState({
    category: initialValues.category || '',
    status:   initialValues.status   || '',
    location: initialValues.location || '',
    sortBy:   initialValues.sortBy   || 'createdAt',
    sortDir:  initialValues.sortDir  || 'desc',
  });

  const emit = (kw, f) => onSearch({ keyword: kw ?? keyword, ...(f ?? filters) });

  const setFilter = (key, val) => {
    const next = { ...filters, [key]: val === 'ALL' ? '' : val };
    setF(next);
    onFilter({ keyword, ...next });
  };

  const clear = () => {
    setKeyword('');
    const zero = { category: '', status: '', location: '', sortBy: 'createdAt', sortDir: 'desc' };
    setF(zero);
    emit('', zero);
  };

  const hasActive = keyword || filters.category || filters.status || filters.location;
  const activeCat = filters.category || 'ALL';

  return (
    <div className="space-y-3">

      {/* ── Search bar row ── */}
      <form onSubmit={e => { e.preventDefault(); emit(); }} className="flex gap-2">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="Search title, description, location…"
            className="input-field pl-10 pr-10"
          />
          {keyword && (
            <button type="button"
                    onClick={() => { setKeyword(''); emit(''); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 btn-icon w-6 h-6 text-gray-400">
              <FiX className="text-sm" />
            </button>
          )}
        </div>

        <button type="submit" className="btn-primary px-5 flex-shrink-0">Search</button>

        <button
          type="button"
          onClick={() => setFilters(p => !p)}
          className={`btn-secondary flex-shrink-0 flex items-center gap-1.5 px-3.5 ${
            showFilters ? 'border-primary-400 text-primary-600 dark:text-primary-400' : ''
          }`}
        >
          <FiFilter className="text-sm" />
          <span className="hidden sm:inline text-sm">Filters</span>
          {hasActive && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />}
          <motion.span animate={{ rotate: showFilters ? 180 : 0 }} transition={{ duration: .2 }}>
            <FiChevronDown className="text-sm" />
          </motion.span>
        </button>
      </form>

      {/* ── Category pill strip ── */}
      <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
        {CATEGORIES.slice(0, 8).map(cat => (
          <Pill
            key={cat}
            label={cat}
            active={activeCat === cat}
            onClick={() => setFilter('category', cat)}
          />
        ))}
      </div>

      {/* ── Advanced filter panel ── */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: .25, ease: [.16,1,.3,1] }}
            className="overflow-hidden"
          >
            <div className="glass-card p-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Status */}
                <div>
                  <label className="label text-xs">Status</label>
                  <select
                    value={filters.status || 'ALL'}
                    onChange={e => setFilter('status', e.target.value)}
                    className="input-field text-sm py-2"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className="label text-xs">Location</label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={e => setFilter('location', e.target.value)}
                    placeholder="e.g. Library, Block A"
                    className="input-field text-sm py-2"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="label text-xs">Sort by</label>
                  <select
                    value={`${filters.sortBy}_${filters.sortDir}`}
                    onChange={e => {
                      const [sortBy, sortDir] = e.target.value.split('_');
                      const next = { ...filters, sortBy, sortDir };
                      setF(next);
                      onFilter({ keyword, ...next });
                    }}
                    className="input-field text-sm py-2"
                  >
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {hasActive && (
                <button onClick={clear}
                        className="mt-4 flex items-center gap-1.5 text-xs text-red-500
                                   hover:text-red-700 font-medium transition-colors">
                  <FiX /> Clear all filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchFilter;
