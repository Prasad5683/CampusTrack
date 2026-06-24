import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiTrash2 } from 'react-icons/fi';
import { itemsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminItems = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost');
  const [keyword, setKeyword] = useState('');
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });

  useEffect(() => { fetchItems(); }, [activeTab]);

  const fetchItems = async (page = 0, search = keyword) => {
    setLoading(true);
    try {
      const res = activeTab === 'lost'
        ? await itemsAPI.getLostItems({ keyword: search, page, size: 10 })
        : await itemsAPI.getFoundItems({ keyword: search, page, size: 10 });
      const data = res.data.data;
      setItems(data.content || []);
      setPagination({ page: data.number, totalPages: data.totalPages, totalElements: data.totalElements });
    } catch (error) {
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this item?')) return;
    try {
      if (activeTab === 'lost') {
        await itemsAPI.deleteLostItem(id);
      } else {
        await itemsAPI.deleteFoundItem(id);
      }
      toast.success('Item removed');
      fetchItems(pagination.page);
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Item Moderation</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and moderate reported items</p>
      </div>

      {/* Tabs */}
      <div className="glass-card p-1 flex w-fit">
        {['lost', 'found'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              activeTab === tab
                ? 'bg-gradient-to-r from-primary-600 to-accent-purple text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'lost' ? '🔍 Lost Items' : '✅ Found Items'}
          </button>
        ))}
      </div>

      {/* Search */}
      <form onSubmit={(e) => { e.preventDefault(); fetchItems(0); }} className="flex gap-3">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search items..."
            className="input-field pl-11"
          />
        </div>
        <button type="submit" className="btn-primary px-6">Search</button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {['Item', 'Category', 'Location', 'Status', 'Reporter', 'Date', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {items.map((item, i) => (
                  <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">
                              {activeTab === 'lost' ? '🔍' : '✅'}
                            </div>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm truncate max-w-[150px]">{item.title}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{item.category}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{item.location}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${item.status === 'ACTIVE' ? 'status-active' : 'status-claimed'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{item.createdBy?.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <FiTrash2 />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => fetchItems(pagination.page - 1)} disabled={pagination.page === 0} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
          <span className="flex items-center px-4 text-sm text-gray-500">Page {pagination.page + 1} of {pagination.totalPages}</span>
          <button onClick={() => fetchItems(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next →</button>
        </div>
      )}
    </div>
  );
};

export default AdminItems;
