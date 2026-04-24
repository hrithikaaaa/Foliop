import React from 'react';

export function BookCardSkeleton() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start gap-4">
        <div className="skeleton w-14 h-20 rounded-sm" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="skeleton h-5 w-3/4 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="skeleton h-7 w-16 rounded" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
      <div className="skeleton h-10 w-full rounded-lg" />
    </div>
  );
}

export function TransactionCardSkeleton() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex justify-between">
        <div className="space-y-1">
          <div className="skeleton h-3 w-12 rounded" />
          <div className="skeleton h-5 w-32 rounded" />
        </div>
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[0,1].map(i => (
          <div key={i} className="space-y-1">
            <div className="skeleton h-3 w-16 rounded" />
            <div className="skeleton h-4 w-24 rounded" />
          </div>
        ))}
      </div>
      <div className="skeleton h-10 w-full rounded-lg" />
    </div>
  );
}
