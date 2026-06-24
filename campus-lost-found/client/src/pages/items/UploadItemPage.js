import React, { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { HiUpload, HiX, HiPhotograph } from 'react-icons/hi';
import { itemsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'ELECTRONICS', label: '📱 Electronics' },
  { value: 'BOOKS', label: '📚 Books' },
  { value: 'CLOTHING', label: '👕 Clothing' },
  { value: 'ACCESSORIES', label: '⌚ Accessories' },
  { value: 'DOCUMENTS', label: '📄 Documents' },
  { value: 'KEYS', label: '🔑 Keys' },
  { value: 'WALLET', label: '👛 Wallet' },
  { value: 'BAG', label: '🎒 Bag' },
  { value: 'SPORTS', label: '⚽ Sports' },
  { value: 'STATIONERY', label: '✏️ Stationery' },
  { value: 'JEWELRY', label: '💍 Jewelry' },
  { value: 'OTHER', label: '📦 Other' },
];

const LOCATIONS = [
  'Library', 'Cafeteria', 'Block A', 'Block B', 'Block C',
  'Sports Complex', 'Auditorium', 'Parking Lot', 'Lab 1', 'Lab 2',
  'Admin Block', 'Hostel', 'Garden', 'Bus Stop', 'Other'
];

const UploadItemPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [itemType, setItemType] = useState(searchParams.get('type') || 'lost');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', location: '',
    dateLostOrFound: '', storageLocation: ''
  });
  const [errors, setErrors] = useState({});

  const onDrop = useCallback((acceptedFiles) => {
    const newImages = acceptedFiles.slice(0, 5 - images.length).map(file =>
      Object.assign(file, { preview: URL.createObjectURL(file) })
    );
    setImages(prev => [...prev, ...newImages].slice(0, 5));
  }, [images]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 5,
    maxSize: 10 * 1024 * 1024,
  });

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errs = {};
    if (!form.title) errs.title = 'Title is required';
    if (!form.category) errs.category = 'Category is required';
    if (!form.location) errs.location = 'Location is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      const itemData = {
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        dateLostOrFound: form.dateLostOrFound || null,
        storageLocation: form.storageLocation || null,
      };
      formData.append('item', new Blob([JSON.stringify(itemData)], { type: 'application/json' }));
      images.forEach(img => formData.append('images', img));

      if (itemType === 'lost') {
        await itemsAPI.createLostItem(formData);
      } else {
        await itemsAPI.createFoundItem(formData);
      }

      toast.success(`${itemType === 'lost' ? 'Lost' : 'Found'} item reported successfully!`);
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Report an Item</h1>
        <p className="text-gray-500 dark:text-gray-400">Fill in the details to help others find or return the item.</p>
      </div>

      {/* Type Toggle */}
      <div className="glass-card p-1 flex mb-6">
        {['lost', 'found'].map(type => (
          <button
            key={type}
            onClick={() => setItemType(type)}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
              itemType === type
                ? type === 'lost'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md'
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            {type === 'lost' ? '🔍 I Lost Something' : '✅ I Found Something'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <HiPhotograph className="text-primary-500" /> Photos
            <span className="text-xs text-gray-400 font-normal">(up to 5 images)</span>
          </h3>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
              isDragActive
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <input {...getInputProps()} />
            <HiUpload className="text-4xl text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-300 font-medium">
              {isDragActive ? 'Drop images here...' : 'Drag & drop images or click to browse'}
            </p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 10MB each</p>
          </div>

          {/* Image previews */}
          {images.length > 0 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden group">
                  <img src={img.preview} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <HiX className="text-white text-xl" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-xs bg-primary-600 text-white px-1 rounded">Main</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Item Details */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Item Details</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: '' }); }}
              placeholder="e.g. Black iPhone 14 Pro, Blue Backpack..."
              className={`input-field ${errors.title ? 'border-red-500' : ''}`}
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the item in detail - color, brand, distinguishing features..."
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) => { setForm({ ...form, category: e.target.value }); setErrors({ ...errors, category: '' }); }}
                className={`input-field ${errors.category ? 'border-red-500' : ''}`}
              >
                <option value="">Select category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Location <span className="text-red-500">*</span>
              </label>
              <select
                value={form.location}
                onChange={(e) => { setForm({ ...form, location: e.target.value }); setErrors({ ...errors, location: '' }); }}
                className={`input-field ${errors.location ? 'border-red-500' : ''}`}
              >
                <option value="">Select location</option>
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Date {itemType === 'lost' ? 'Lost' : 'Found'}
              </label>
              <input
                type="datetime-local"
                value={form.dateLostOrFound}
                onChange={(e) => setForm({ ...form, dateLostOrFound: e.target.value })}
                className="input-field"
              />
            </div>

            {itemType === 'found' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Storage Location
                </label>
                <input
                  type="text"
                  value={form.storageLocation}
                  onChange={(e) => setForm({ ...form, storageLocation: e.target.value })}
                  placeholder="Where is it stored now?"
                  className="input-field"
                />
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-4">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Uploading...
              </span>
            ) : `Report ${itemType === 'lost' ? 'Lost' : 'Found'} Item`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadItemPage;
