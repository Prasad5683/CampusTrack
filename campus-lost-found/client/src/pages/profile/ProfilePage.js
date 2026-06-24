import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiEdit2, FiLock, FiSave } from 'react-icons/fi';
import { HiStar, HiShieldCheck } from 'react-icons/hi';
import { usersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    department: user?.department || '',
    studentId: user?.studentId || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await usersAPI.updateProfile(form);
      updateUser(res.data.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await usersAPI.updateProfileImage(formData);
      updateUser(res.data.data);
      toast.success('Profile image updated!');
    } catch (error) {
      toast.error('Failed to update image');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await usersAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setChangingPassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-gray-900 dark:text-white">My Profile</h1>

      {/* Profile Card */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-primary-200 dark:border-primary-800">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-3xl font-black">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors shadow-lg">
              <FiCamera className="text-white text-sm" />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
            <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-xl">
                <HiStar className="text-yellow-500" />
                <span className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                  {user?.reputationScore || 0} pts
                </span>
              </div>
              {user?.isEmailVerified && (
                <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-xl">
                  <HiShieldCheck className="text-green-500" />
                  <span className="text-sm font-semibold text-green-700 dark:text-green-400">Verified</span>
                </div>
              )}
              <span className={`badge ${user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          <button onClick={() => setEditing(!editing)} className="btn-secondary px-4 py-2 text-sm flex items-center gap-2">
            <FiEdit2 /> Edit
          </button>
        </div>

        {/* Edit form */}
        {editing && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleUpdateProfile}
            className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'Full Name', placeholder: 'Your name' },
                { key: 'phoneNumber', label: 'Phone', placeholder: '+91 XXXXX XXXXX' },
                { key: 'department', label: 'Department', placeholder: 'e.g. CSE' },
                { key: 'studentId', label: 'Student ID', placeholder: 'e.g. 2021CS001' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                  <input
                    type="text"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="input-field"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </motion.form>
        )}
      </div>

      {/* Change Password */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FiLock className="text-primary-500" />
            <h3 className="font-bold text-gray-900 dark:text-white">Password & Security</h3>
          </div>
          <button onClick={() => setChangingPassword(!changingPassword)} className="btn-secondary px-4 py-2 text-sm">
            Change Password
          </button>
        </div>

        {changingPassword && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleChangePassword}
            className="space-y-4"
          >
            {[
              { key: 'currentPassword', label: 'Current Password' },
              { key: 'newPassword', label: 'New Password' },
              { key: 'confirmPassword', label: 'Confirm New Password' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                <input
                  type="password"
                  value={passwordForm[key]}
                  onChange={(e) => setPasswordForm({ ...passwordForm, [key]: e.target.value })}
                  placeholder="••••••••"
                  className="input-field"
                />
              </div>
            ))}
            <div className="flex gap-3">
              <button type="button" onClick={() => setChangingPassword(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </motion.form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
