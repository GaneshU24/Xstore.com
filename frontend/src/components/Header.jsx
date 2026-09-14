import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchProducts } from '../redux/productsSlice';


function formatPrice(n) {
  const num = Number(n);
  if (Number.isNaN(num) || !Number.isFinite(num)) return '₹0';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export default function Header() {
  const dispatch = useDispatch();

  const searchResults = useSelector((s) => s.products?.searchResults || []);
  const totalQuantity = useSelector((s) => s.cart?.totalQuantity || 0);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const rootRef = useRef(null);

  useEffect(() => {
    if (query == null) return;

    const controller = new AbortController();

    const doSearch = async () => {
      try {
        const q = query == null ? '' : String(query);
        dispatch(searchProducts(q));
      } catch (err) {
        if (err?.name !== 'CanceledError') {
          console.error('[Header] Search API failed:', err?.response?.data || err?.message || err);
        }
      }
    };

    doSearch();
    return () => controller.abort();
  }, [dispatch, query]);


  useEffect(() => {
    const onDocMouseDown = (e) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, []);

  const computedResults = useMemo(() => (Array.isArray(searchResults) ? searchResults : []), [searchResults]);

  return (
    <header ref={rootRef} className="sticky top-0 z-50 bg-slate-950/70 backdrop-blur border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-200">Xstore</div>
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-3 py-1">
              <span className="text-[12px] font-extrabold text-emerald-200">19 Mins</span>
            </div>
          </div>

          <div className="flex-1 relative">
            <input
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                setQuery(v);
                dispatch(searchProducts(v));
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder="Search products..."
              className="w-full h-11 rounded-2xl bg-slate-900/40 border border-white/10 px-4 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/25"
            />

            {open && computedResults.length > 0 ? (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl overflow-hidden bg-slate-950 border border-white/10 shadow-lg shadow-black/30">
                <div className="max-h-[360px] overflow-y-auto">
                  {computedResults.map((p) => {
                    const id = p?._id ?? p?.id;
                    const price = formatPrice(p?.price);
                    const mrp = p?.mrp != null ? Number(p.mrp) : 0;
                    const pr = p?.price != null ? Number(p.price) : 0;
                    const discountPercent = mrp > 0 && mrp !== pr ? Math.round(((mrp - pr) / mrp) * 100) : 0;

                    return (
                      <div
                        key={String(id)}
                        className="px-4 py-3 hover:bg-white/5 cursor-pointer flex items-center justify-between gap-4"
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-50 truncate">{p?.title || p?.name || 'Product'}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-slate-400">
                            <span className="text-emerald-200">{price}</span>
                            {discountPercent > 0 ? (
                              <span className="rounded-full bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 text-[11px] font-extrabold text-emerald-200">
                                {discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="shrink-0 rounded-xl bg-emerald-400 text-slate-900 font-extrabold px-3 py-2 hover:bg-emerald-300 transition"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setOpen(false);
                          }}
                        >
                          Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div className="min-w-[170px] flex justify-end">
            <button
              type="button"
              className="relative inline-flex items-center gap-2 rounded-2xl bg-slate-900/40 border border-white/10 px-4 py-2 hover:bg-slate-900/60 transition"
            >
              <span className="text-slate-100 font-extrabold">Cart</span>
              <span className="rounded-full bg-emerald-400/15 border border-emerald-400/25 px-2 py-0.5 text-[12px] font-extrabold text-emerald-200">
                {totalQuantity}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

