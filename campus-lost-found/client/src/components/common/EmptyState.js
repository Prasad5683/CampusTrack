import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon        = '🔍',
  title       = 'Nothing here yet',
  description = 'No items found matching your criteria.',
  actionLabel,
  actionHref,
  onAction,
  secondaryLabel,
  secondaryHref,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .4, ease: [.16,1,.3,1] }}
    className="flex flex-col items-center justify-center py-20 px-6 text-center"
  >
    {/* Icon */}
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
      className="text-6xl mb-6 select-none"
      role="img" aria-label={title}
    >
      {icon}
    </motion.div>

    {/* Text */}
    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed mb-7">
      {description}
    </p>

    {/* Actions */}
    {actionLabel && (
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {actionHref
          ? <Link to={actionHref} className="btn-primary">{actionLabel}</Link>
          : <button onClick={onAction} className="btn-primary">{actionLabel}</button>
        }
        {secondaryLabel && secondaryHref && (
          <Link to={secondaryHref} className="btn-secondary">{secondaryLabel}</Link>
        )}
      </div>
    )}
  </motion.div>
);

export default EmptyState;
