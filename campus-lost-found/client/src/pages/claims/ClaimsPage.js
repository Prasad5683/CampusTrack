import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiClipboardList, HiCheckCircle, HiXCircle, HiClock, HiX } from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';
import { claimsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const statusConfig = {
  PENDING: { icon: HiClock, color: 'status-pending', label: 'Pending' },
  APPROVED: { icon: HiCheckCircle, color: 'status-approved', label: 'Approved' },
  REJECTED: { icon: HiXCircle, color: 'status-rejected', label: 'Rejected' },
  CANCELLED: { icon: HiX, color: 'badge bg-gray-100 text-gray-700', label: 'Cancelled' },
};

const ClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0 });

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async (page = 0) => {
    setLoading(true);
    try {
      const res = await claimsAPI.getMyClaims({ page, size: 10 });
      const data = res.data.data;
      setClaims(data.content || []);
      setPagination({ page: data.number, totalPages: data.totalPages });
    } catch (error) {
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (claimId) => {
    if (!window.confirm('Cancel this claim?')) return;
    try {
      await claimsAPI.cancelClaim(claimId);
      toast.success('Claim cancelled');
      fetchClaims();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel claim');
    }
  };

  if (loading) return <LoadingSpinner text="Loading claims..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">My Claims</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track the status of your item claims</p>
      </div>

      {claims.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No Claims Yet"
          description="You haven't submitted any claims. Browse items to find yours!"
          actionLabel="Browse Lost Items"
          actionHref="/items/lost"
        />
      ) : (
        <div className="space-y-4">
          {claims.map((claim, i) => {
            const status = statusConfig[claim.status] || statusConfig.PENDING;
            const StatusIcon = status.icon;
            const timeAgo = claim.createdAt
              ? formatDistanceToNow(new Date(claim.createdAt), { addSuffix: true })
              : '';

            return (
              <motion.div
                key={claim.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-6"
              >
                <div className="flex items-start gap-4">
                  {/* Item image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                    {claim.item?.imageUrl ? (
                      <img src={claim.item.imageUrl} alt={claim.item?.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">
                        {claim.itemType === 'LOST' ? '🔍' : '✅'}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {claim.item?.title || 'Unknown Item'}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {claim.itemType} item • {timeAgo}
                        </p>
                      </div>
                      <span className={status.color}>
                        <StatusIcon className="inline mr-1" />
                        {status.label}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                      {claim.claimMessage}
                    </p>

                    {claim.adminNote && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-3">
                        <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Admin Note:</p>
                        <p className="text-sm text-blue-600 dark:text-blue-300">{claim.adminNote}</p>
                      </div>
                    )}

                    {claim.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancel(claim.id)}
                        className="text-sm text-red-500 hover:text-red-700 font-medium"
                      >
                        Cancel Claim
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => fetchClaims(pagination.page - 1)} disabled={pagination.page === 0} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
          <button onClick={() => fetchClaims(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next →</button>
        </div>
      )}
    </div>
  );
};

export default ClaimsPage;
