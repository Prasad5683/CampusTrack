import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiLocationMarker, HiClock, HiEye, HiTag, HiUser,
  HiChat, HiCheckCircle, HiArrowLeft, HiQrcode
} from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';
import { itemsAPI, claimsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ItemCard from '../../components/common/ItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ItemDetailPage = ({ type }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimModal, setClaimModal] = useState(false);
  const [claimForm, setClaimForm] = useState({ claimMessage: '', proofDescription: '' });
  const [claimLoading, setClaimLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = type === 'lost'
          ? await itemsAPI.getLostItemById(id)
          : await itemsAPI.getFoundItemById(id);
        setItem(res.data.data);

        // Fetch matches
        const matchRes = await itemsAPI.getSuggestedMatches(id, type.toUpperCase());
        setMatches(matchRes.data.data || []);
      } catch (error) {
        toast.error('Item not found');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, type]);

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!claimForm.claimMessage) { toast.error('Please describe your claim'); return; }

    setClaimLoading(true);
    try {
      const formData = new FormData();
      const claimData = {
        itemId: parseInt(id),
        itemType: type.toUpperCase(),
        claimMessage: claimForm.claimMessage,
        proofDescription: claimForm.proofDescription,
      };
      formData.append('claim', new Blob([JSON.stringify(claimData)], { type: 'application/json' }));

      await claimsAPI.submitClaim(formData);
      toast.success('Claim submitted successfully!');
      setClaimModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit claim');
    } finally {
      setClaimLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!item) return null;

  const allImages = [item.imageUrl, ...(item.additionalImages || [])].filter(Boolean);
  const isOwner = user?.id === item.createdBy?.id;
  const timeAgo = item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 transition-colors">
        <HiArrowLeft /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="glass-card overflow-hidden rounded-2xl mb-4">
            <div className="aspect-square bg-gray-100 dark:bg-gray-800">
              {allImages[selectedImage] ? (
                <img src={allImages[selectedImage]} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">
                  {type === 'lost' ? '🔍' : '✅'}
                </div>
              )}
            </div>
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className={`badge text-sm font-semibold ${type === 'lost' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                {type === 'lost' ? '🔍 Lost' : '✅ Found'}
              </span>
              <span className={`badge ${item.status === 'ACTIVE' ? 'status-active' : 'status-claimed'}`}>
                {item.status}
              </span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">{item.title}</h1>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{item.description}</p>
          </div>

          {/* Meta info */}
          <div className="glass-card p-4 space-y-3">
            {[
              { icon: HiTag, label: 'Category', value: item.category },
              { icon: HiLocationMarker, label: 'Location', value: item.location },
              { icon: HiClock, label: 'Reported', value: timeAgo },
              { icon: HiEye, label: 'Views', value: item.viewCount },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon className="text-primary-500 text-lg flex-shrink-0" />
                <span className="text-sm text-gray-500 dark:text-gray-400 w-20">{label}:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>
              </div>
            ))}
            {item.storageLocation && (
              <div className="flex items-center gap-3">
                <HiLocationMarker className="text-green-500 text-lg" />
                <span className="text-sm text-gray-500 dark:text-gray-400 w-20">Stored at:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{item.storageLocation}</span>
              </div>
            )}
          </div>

          {/* Reporter */}
          <div className="glass-card p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium uppercase tracking-wide">Reported by</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold">
                  {item.createdBy?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.createdBy?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.createdBy?.department}</p>
                </div>
              </div>
              {isAuthenticated && !isOwner && (
                <Link
                  to={`/dashboard/chat/${item.createdBy?.id}`}
                  className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:underline"
                >
                  <HiChat /> Message
                </Link>
              )}
            </div>
          </div>

          {/* Actions */}
          {isAuthenticated && !isOwner && item.status === 'ACTIVE' && (
            <button
              onClick={() => setClaimModal(true)}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
            >
              <HiCheckCircle className="text-xl" />
              {type === 'lost' ? 'I Found This Item' : 'This is Mine'}
            </button>
          )}

          {!isAuthenticated && (
            <Link to="/login" className="btn-primary w-full py-4 text-base text-center block">
              Sign in to Claim
            </Link>
          )}

          {/* QR Code */}
          {item.qrCodeUrl && (
            <div className="glass-card p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-center gap-1">
                <HiQrcode /> QR Code for this item
              </p>
              <img src={item.qrCodeUrl} alt="QR Code" className="w-24 h-24 mx-auto" />
            </div>
          )}
        </div>
      </div>

      {/* AI Suggested Matches */}
      {matches.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🤖</span>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Suggested Matches</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matches.map(match => (
              <ItemCard key={match.id} item={match} />
            ))}
          </div>
        </div>
      )}

      {/* Claim Modal */}
      {claimModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Submit Claim</h3>
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Why is this yours? *
                </label>
                <textarea
                  value={claimForm.claimMessage}
                  onChange={(e) => setClaimForm({ ...claimForm, claimMessage: e.target.value })}
                  placeholder="Describe identifying features, when/where you lost it..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Additional Proof (optional)
                </label>
                <textarea
                  value={claimForm.proofDescription}
                  onChange={(e) => setClaimForm({ ...claimForm, proofDescription: e.target.value })}
                  placeholder="Any additional proof of ownership..."
                  rows={2}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setClaimModal(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={claimLoading} className="btn-primary flex-1">
                  {claimLoading ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ItemDetailPage;
