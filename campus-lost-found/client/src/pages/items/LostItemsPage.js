import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiViewGrid, HiViewList } from 'react-icons/hi';
import { itemsAPI } from '../../services/api';
import ItemCard from '../../components/common/ItemCard';
import SearchFilter from '../../components/common/SearchFilter';
import { SkeletonList } from '../../components/common/SkeletonCard';
import EmptyState from '../../components/common/EmptyState';

const LostItemsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [filters, setFilters] = useState({ page: 0, size: 12 });

  const fetchItems = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await itemsAPI.getLostItems({ ...filters, ...params });
      const data = res.data.data;
      setItems(data.content || []);
      setPagination({
        page: data.number,
        totalPages: data.totalPages,
        totalElements: data.totalElements,
      });
    } catch (error) {
      console.error('Failed to fetch lost items:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchItems(); }, []);

  const handleSearch = (searchParams) => {
    const newFilters = { ...searchParams, page: 0, size: 12 };
    setFilters(newFilters);
    fetchItems(newFilters);
  };

  const handlePageChange = (newPage) => {
    const newFilters = { ...filters, page: newPage };
    setFilters(newFilters);
    fetchItems(newFilters);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">🔍</span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Lost Items</h1>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Browse {pagination.totalElements} reported lost items on campus
        </p>
      </motion.div>

      {/* Search & Filter */}
      <div className="mb-6">
        <SearchFilter onSearch={handleSearch} onFilter={handleSearch} />
      </div>

      {/* View toggle & count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {items.length} of {pagination.totalElements} items
        </p>
        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl p-1 border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <HiViewGrid className="text-lg" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <HiViewList className="text-lg" />
          </button>
        </div>
      </div>

      {/* Items */}
      {loading ? (
        <SkeletonList count={12} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No Lost Items Found"
          description="No items match your search criteria. Try adjusting your filters."
          actionLabel="Report a Lost Item"
          actionHref="/dashboard/upload?type=lost"
        />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }
        >
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ItemCard item={item} viewMode={viewMode} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 0}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-50"
          >
            ← Previous
          </button>
          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
            const pageNum = Math.max(0, pagination.page - 2) + i;
            if (pageNum >= pagination.totalPages) return null;
            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                  pageNum === pagination.page
                    ? 'bg-primary-600 text-white shadow-glow'
                    : 'btn-secondary'
                }`}
              >
                {pageNum + 1}
              </button>
            );
          })}
          <button
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages - 1}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-50"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default LostItemsPage;
