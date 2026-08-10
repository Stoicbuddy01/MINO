import React from 'react';

interface SkeletonCardProps {
  lines?: number;
  className?: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ lines = 3, className = '' }) => (
  <div className={`p-5 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse space-y-3 ${className}`}>
    <div className="h-4 bg-slate-800 rounded-lg w-2/3" />
    {Array.from({ length: lines - 1 }).map((_, i) => (
      <div key={i} className={`h-3 bg-slate-800 rounded-lg ${i === lines - 2 ? 'w-1/2' : 'w-full'}`} />
    ))}
  </div>
);

export const SkeletonGrid: React.FC<{ count?: number; cols?: string }> = ({
  count = 6,
  cols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}) => (
  <div className={`grid ${cols} gap-6`}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} lines={4} />
    ))}
  </div>
);

export const SkeletonRow: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse space-y-2">
        <div className="h-3 bg-slate-800 rounded w-1/2" />
        <div className="h-7 bg-slate-800 rounded w-3/4" />
      </div>
    ))}
  </div>
);
