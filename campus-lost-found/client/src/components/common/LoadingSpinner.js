import { motion } from 'framer-motion';
import { HiAcademicCap } from 'react-icons/hi';

const SIZES = { sm: 32, md: 44, lg: 64 };

const LoadingSpinner = ({ fullScreen = false, size = 'md', text = 'Loading…' }) => {
  const dim = SIZES[size] ?? SIZES.md;

  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Ring + icon */}
      <div className="relative" style={{ width: dim, height: dim }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, ease: 'linear', duration: .9 }}
          className="absolute inset-0 rounded-full border-[3px] border-primary-100 dark:border-primary-900"
          style={{ borderTopColor: '#6366f1' }}
        />
        {/* Trailing arc for depth */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, ease: 'linear', duration: 1.8 }}
          className="absolute inset-[6px] rounded-full border-[2px] border-transparent"
          style={{ borderBottomColor: '#8b5cf6' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <HiAcademicCap className="text-primary-600 dark:text-primary-400" style={{ fontSize: dim * .38 }} />
        </div>
      </div>

      {text && (
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium animate-pulse">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center
                      bg-white/80 dark:bg-[#0a0f1e]/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-16">
      {content}
    </div>
  );
};

export default LoadingSpinner;
