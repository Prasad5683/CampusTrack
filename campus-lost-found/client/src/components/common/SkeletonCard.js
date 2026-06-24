import React from 'react';

const SkeletonCard = () => (
  <div className="glass-card overflow-hidden animate-pulse">
    <div className="h-48 skeleton" />
    <div className="p-4 space-y-3">
      <div className="flex justify-between">
        <div className="h-4 skeleton rounded w-3/4" />
        <div className="h-4 skeleton rounded w-16" />
      </div>
      <div className="h-3 skeleton rounded w-full" />
      <div className="h-3 skeleton rounded w-2/3" />
      <div className="flex justify-between pt-2">
        <div className="h-3 skeleton rounded w-24" />
        <div className="h-3 skeleton rounded w-16" />
      </div>
    </div>
  </div>
);

export const SkeletonList = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default SkeletonCard;
