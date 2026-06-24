import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiMoreVertical } from 'react-icons/fi';
import { HiShieldCheck, HiUser, HiBan } from 'react-icons/hi';
import { usersAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async (page = 0, search = keyword) => {
    setLoading(true);
    try {
      const res = await usersAPI.getAllUsers({ keyword: search, page, size: 10 });
      const data = res.data.data;
      setUsers(data.content || []);
      setPagination({ page: data.number, totalPages: data.totalPages, totalElements: data.totalElements });
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await usersAPI.toggleUserStatus(userId);
      toast.success('User status updated');
      fetchUsers(pagination.page);
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(0, keyword);
  };

  if (loading) return <LoadingSpinner text="Loading users..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">User Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{pagination.totalElements} total users</p>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search users by name, email, department..."
            className="input-field pl-11"
          />
        </div>
        <button type="submit" className="btn-primary px-6">Search</button>
      </form>

      {/* Users Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                {['User', 'Department', 'Student ID', 'Role', 'Status', 'Reputation', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((u, i) => (
                <motion.tr
                  key={u.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
                        {u.profileImage ? (
                          <img src={u.profileImage} alt={u.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{u.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{u.department || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{u.studentId || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                      {u.role === 'ADMIN' ? <HiShieldCheck className="inline mr-1" /> : <HiUser className="inline mr-1" />}
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${u.isEmailVerified ? 'status-active' : 'status-pending'}`}>
                      {u.isEmailVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                    ⭐ {u.reputationScore || 0}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                        u.isEmailVerified
                          ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400'
                          : 'bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400'
                      }`}
                    >
                      {u.isEmailVerified ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => fetchUsers(pagination.page - 1)} disabled={pagination.page === 0} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
          <span className="flex items-center px-4 text-sm text-gray-500">Page {pagination.page + 1} of {pagination.totalPages}</span>
          <button onClick={() => fetchUsers(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next →</button>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
