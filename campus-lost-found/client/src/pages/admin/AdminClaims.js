import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiCheckCircle, HiXCircle, HiClock } from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';
import { claimsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const AdminClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0 });
  const [actionModal, setActionModal] = useState(null);
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => { fetchClaims(); }, [statusFilter]);

  const fetchClaims = async (page = 0) => {
    setLoading(true);
    try {
      const res = await claimsAPI.getAllClaims({ page, size: 10, status: statusFilter || undefined });
      const data = res.data.data;
      setClaims(data.content || []);
      setPagination({ page: data.number, totalPages: data.totalPages });
    } catch (error) {
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (status) => {
    if (!actionModal) return;
    try {
      await claimsAPI.updateClaimStatus(actionModal.id, { status, adminNote });
      toast.success(`Claim ${status.toLowerCase()}!`);
      setActionModal(null);
      setAdminNote('');
      fetchClaims(pagination.page);
    } catch (error) {
      toast.error('Failed to update claim');
    }
  };

  if (loading) return <LoadingSpinner text="Loading claims..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Claims Management</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Review and process claim requests</p>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {['', 'PENDING', 'APPROVED', 'REJECTED'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              statusFilter === status
                ? 'bg-primary-600 text-white shadow-glow'
                : 'btn-secondary'
            }`}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      {claims.length === 0 ? (
        <EmptyState icon="📋" title="No Claims" description="No claims match the selected filter." />
      ) : (
        <div className="space-y-4">
          {claims.map((claim, i) => (
            <motion.div
              key={claim.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                  {claim.item?.imageUrl ? (
                    <img src={claim.item.imageUrl} alt={claim.item?.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      {claim.itemType === 'LOST' ? '🔍' : '✅'}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {claim.item?.title || 'Unknown Item'}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Claimed by <strong>{claim.claimant?.name}</strong> •{' '}
                        {claim.createdAt ? formatDistanceToNow(new Date(claim.createdAt), { addSuffix: true }) : ''}
                      </p>
                    </div>
                    <span className={`badge text-xs flex-shrink-0 ${
                      claim.status === 'PENDING' ? 'status-pending' :
                      claim.status === 'APPROVED' ? 'status-approved' : 'status-rejected'
                    }`}>
                      {claim.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{claim.claimMessage}</p>

                  {claim.proofDescription && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <strong>Proof:</strong> {claim.proofDescription}
                    </p>
                  )}

                  {claim.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActionModal(claim)}
                        className="flex items-center gap-1.5 text-sm bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <HiCheckCircle /> Review
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => fetchClaims(pagination.page - 1)} disabled={pagination.page === 0} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
          <button onClick={() => fetchClaims(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next →</button>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Review Claim</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              <strong>{actionModal.claimant?.name}</strong> claims: "{actionModal.claimMessage}"
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Admin Note (optional)
              </label>
              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Add a note for the claimant..."
                rows={3}
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActionModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => handleAction('REJECTED')}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                <HiXCircle /> Reject
              </button>
              <button onClick={() => handleAction('APPROVED')}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                <HiCheckCircle /> Approve
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminClaims;
