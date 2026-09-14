
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyShops, unfollowShop } from '../../features/shops/shopsSlice';

function normalizeShops(shops) {
  return Array.isArray(shops) ? shops : [];
}

export default function MyShops() {
  const dispatch = useDispatch();
  const shops = useSelector((s) => normalizeShops(s.shops?.shops));
  const loading = useSelector((s) => Boolean(s.shops?.loading));

  const [view, setView] = useState('grid');

  useEffect(() => {
    dispatch(fetchMyShops());
  }, [dispatch]);

  const containerClass = useMemo(() => {
    return view === 'list' ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';
  }, [view]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-extrabold text-slate-50">My Shops</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('grid')}
            className={
              view === 'grid'
                ? 'px-3 py-2 rounded-xl bg-emerald-400 text-slate-900 font-extrabold'
                : 'px-3 py-2 rounded-xl bg-slate-900/40 border border-white/10 text-slate-100 font-extrabold'
            }
          >
            Grid
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={
              view === 'list'
                ? 'px-3 py-2 rounded-xl bg-emerald-400 text-slate-900 font-extrabold'
                : 'px-3 py-2 rounded-xl bg-slate-900/40 border border-white/10 text-slate-100 font-extrabold'
            }
          >
            List
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-200 font-semibold">Loading...</div>
      ) : shops.length === 0 ? (
        <div className="text-slate-300 font-semibold">You are not following any shops.</div>
      ) : (
        <div className={containerClass}>
          {shops.map((shop) => {
            const shopId = shop?._id || shop?.id;
            const shopName = shop?.shopDetails?.shopName || shop?.name || 'Shop';
            const shopStatus = shop?.isApproved === false ? 'Pending approval' : 'Approved';

            return (
              <div
                key={String(shopId)}
                className="rounded-2xl bg-slate-950/60 border border-white/10 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-lg font-extrabold text-slate-50 truncate">{shopName}</div>
                    <div className="text-xs text-slate-400 mt-1">{shopStatus}</div>
                  </div>
                </div>

                {view === 'list' ? (
                  <div className="text-sm text-slate-300">
                    <div className="truncate">{shop?.shopDetails?.address || ''}</div>
                  </div>
                ) : null}

                <div className="flex items-center gap-2 mt-auto flex-wrap">
                  <Link
                    to={`/shop/${shopId}`}
                    className="flex-1 text-center px-3 py-2 rounded-xl bg-emerald-400 text-slate-900 font-extrabold hover:bg-emerald-300 transition"
                  >
                    Browse Products
                  </Link>
                  <button
                    type="button"
                    onClick={() => dispatch(unfollowShop(shopId))}
                    className="px-3 py-2 rounded-xl bg-slate-900/40 border border-white/10 text-slate-100 font-extrabold hover:bg-slate-900/60 transition"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

