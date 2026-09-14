import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from './ProductCard/ProductCard';
import { addToCart, removeFromCart } from '../features/cart/cartSlice';

function formatPrice(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return '₹0';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

function getDiscountPercent(mrp, price) {
  const m = Number(mrp);
  const p = Number(price);
  if (!Number.isFinite(m) || m <= 0) return 0;
  const discountAmount = Math.max(0, m - p);
  return Math.round((discountAmount / m) * 100);
}

function normalizeTitle(s) {
  if (s == null) return '';
  return String(s);
}

function DiscountBadge({ mrp, price }) {
  const percent = getDiscountPercent(mrp, price);
  if (!percent) return null;
  return (
    <div className="absolute left-2 top-2 z-10 rounded-full bg-emerald-400/15 border border-emerald-400/35 px-3 py-1 text-[11px] font-extrabold text-emerald-200 backdrop-blur">
      {percent}% OFF
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M12 8v5l3 2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function TrendingGrid({ products: productsProp }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((s) => s.cart?.cartItems || []);

  const productsFromStore = useSelector((s) => s.products?.items || []);
  const products = productsProp && Array.isArray(productsProp) ? productsProp : productsFromStore;

  const sorted = useMemo(() => {
    const list = Array.isArray(products) ? [...products] : [];
    list.sort((a, b) => {
      const ap = a?.isPopular === true;
      const bp = b?.isPopular === true;
      if (ap !== bp) return ap ? -1 : 1;
      return (Number(b?.salesCount) || 0) - (Number(a?.salesCount) || 0);
    });
    return list;
  }, [products]);

  return (
    <section className="px-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {sorted
            .filter((p) => p && (p.isPopular === true || (Number(p.salesCount) || 0) > 0))
            .slice(0, 30)
            .map((p) => {
              const productId = p?._id ?? p?.id;
              const cartItem = cartItems.find((it) => it.id === productId);
              const qty = cartItem?.quantity || 0;

              const deliveryMinutes = Number(p?.deliveryMinutes ?? 19);
              const mrp = Number(p?.mrp ?? 0);
              const price = Number(p?.price ?? 0);
              const discountPercent = getDiscountPercent(mrp, price);

              const weightText = p?.weight ? String(p.weight) : '';
              const title = normalizeTitle(p?.title || p?.name || 'Product');

              return (
                <article
                  key={String(productId ?? Math.random())}
                  className="relative rounded-2xl border border-white/10 bg-slate-900/40 p-3 overflow-hidden shadow-sm shadow-black/30 hover:shadow-md hover:shadow-black/40 transition"
                >
                  <DiscountBadge mrp={mrp} price={price} />

                  <div className="relative h-28 rounded-xl overflow-hidden bg-slate-800">
                    <div className="absolute left-2 top-2 rounded-full bg-emerald-500/10 border border-emerald-400/25 px-2 py-1 text-[10px] font-extrabold text-emerald-200 flex items-center gap-1">
                      <span className="text-emerald-200">
                        <ClockIcon />
                      </span>
                      {deliveryMinutes} MINS
                    </div>

                    {p?.image ? (
                      <img src={p.image} alt={title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-800" />
                    )}
                  </div>

                  <div className="mt-3 min-h-[54px]">
                    <div className="line-clamp-2 text-sm font-extrabold text-slate-50">{title}</div>
                    <div className="mt-1 text-xs font-semibold text-slate-400">{weightText}</div>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <div className="text-base font-black text-emerald-300">{formatPrice(price)}</div>
                    {mrp > 0 && mrp !== price ? (
                      <div className="text-xs font-bold text-slate-400 line-through">{formatPrice(mrp)}</div>
                    ) : (
                      <div className="text-xs font-bold text-slate-400" />
                    )}
                  </div>

                  <div className="mt-3">
                    {qty <= 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!productId) return;
                          dispatch(
                            addToCart({
                              id: productId,
                              title: p?.title,
                              price: p?.price,
                              image: p?.image,
                              deliveryMinutes,
                              weight: p?.weight,
                            })
                          );
                        }}
                        className="w-full rounded-xl bg-emerald-400 text-slate-900 font-extrabold py-2 hover:bg-emerald-300 transition"
                      >
                        + ADD
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-2 py-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!productId) return;
                            dispatch(removeFromCart({ id: productId }));
                          }}
                          className="px-2 text-lg font-extrabold text-emerald-200"
                          aria-label="Decrease quantity"
                        >
                          [-]
                        </button>
                        <div className="px-2 text-sm font-extrabold text-slate-100">{qty}</div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!productId) return;
                            dispatch(
                              addToCart({
                                id: productId,
                                title: p?.title,
                                price: p?.price,
                                image: p?.image,
                                deliveryMinutes,
                                weight: p?.weight,
                              })
                            );
                          }}
                          className="px-2 text-lg font-extrabold text-emerald-200"
                          aria-label="Increase quantity"
                        >
                          [+]
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
        </div>
      </div>
    </section>
  );
}

