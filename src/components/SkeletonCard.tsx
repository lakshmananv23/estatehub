import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950/60 shadow-sm h-full animate-pulse">
      {/* Image Skeleton */}
      <div className="aspect-[4/3] w-full bg-zinc-800" />

      {/* Body Skeleton */}
      <div className="flex flex-1 flex-col p-5 space-y-4">
        {/* Price & Title */}
        <div className="space-y-2">
          <div className="h-6 w-1/3 bg-zinc-800 rounded-lg" />
          <div className="h-4 w-3/4 bg-zinc-800 rounded-lg" />
        </div>

        {/* Location */}
        <div className="h-3 w-1/2 bg-zinc-800 rounded-lg" />

        {/* Description */}
        <div className="space-y-1.5">
          <div className="h-3 w-full bg-zinc-800 rounded-lg" />
          <div className="h-3 w-5/6 bg-zinc-800 rounded-lg" />
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-900 pt-4 grid grid-cols-4 gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col items-center space-y-1.5">
              <div className="h-4 w-6 bg-zinc-800 rounded" />
              <div className="h-2 w-8 bg-zinc-800 rounded" />
            </div>
          ))}
        </div>

        {/* Button */}
        <div className="h-10 w-full bg-zinc-800 rounded-2xl mt-4" />
      </div>
    </div>
  );
};
