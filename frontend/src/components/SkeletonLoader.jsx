import React from 'react';

export default function SkeletonLoader() {
  return (
    <div className="px-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-slate-900/30 overflow-hidden">
              <div className="h-28 bg-slate-800 animate-pulse" />
              <div className="p-3">
                <div className="h-4 w-4/5 bg-slate-800 animate-pulse rounded" />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="h-4 w-20 bg-slate-800 animate-pulse rounded" />
                  <div className="h-4 w-12 bg-slate-800 animate-pulse rounded" />
                </div>
                <div className="mt-4 h-10 bg-slate-800 animate-pulse rounded-xl" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/30 p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-800 animate-pulse" />
            <div className="h-4 w-36 bg-slate-800 animate-pulse rounded" />
          </div>

          <div className="mt-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="h-4 w-56 bg-slate-800 animate-pulse rounded" />
                  <div className="mt-2 h-3 w-32 bg-slate-800 animate-pulse rounded" />
                </div>
                <div className="h-9 w-20 bg-slate-800 animate-pulse rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

