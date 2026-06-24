import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <div className="text-9xl font-black gradient-text mb-4">404</div>
      <div className="text-6xl mb-6 float-animation">🔍</div>
      <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Page Not Found</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
        Looks like this page got lost too! Let's help you find your way back.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/" className="btn-primary">Go Home</Link>
        <Link to="/items/lost" className="btn-secondary">Browse Lost Items</Link>
      </div>
    </motion.div>
  </div>
);

export default NotFoundPage;
