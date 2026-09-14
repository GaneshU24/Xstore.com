import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import axios from '../utils/api';
import { setSelectedCategory } from '../features/products/productsSlice';
import ProductCard from './ProductCard/ProductCard';

function normalizeId(v) {
  if (v == null) return '';
  return String(v);
}

function useScrollbarHide() {
  useEffect(() => {
    const styleId = 'scrollbar-hide-style';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .scrollbar-hide::-webkit-scrollbar{display:none !important;}
      .scrollbar-hide{ -ms-overflow-style:none; scrollbar-width:none; }
    `;
    document.head.appendChild(style);
  }, []);
}

export default function CategoryRows({ products: productsProp }) {
  const dispatch = useDispatch();
  useScrollbarHide();

  const productsFromStore = useMemo(() => productsProp || [], [productsProp]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const rowRefs = useRef({});

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError('');

        const [catRes, subRes] = await Promise.all([axios.get('/categories'), axios.get('/subcategories')]);
        if (cancelled) return;

        const cats = Array.isArray(catRes?.data?.items) ? catRes.data.items : catRes?.data?.items || catRes?.data || [];
        const subs = Array.isArray(subRes?.data?.items) ? subRes.data.items : subRes?.data?.items || subRes?.data || [];

        setCategories(Array.isArray(cats) ? cats : []);
        setSubCategories(Array.isArray(subs) ? subs : []);
      } catch (err) {
        if (cancelled) return;
        setError(err?.response?.data?.message || err?.message || 'Failed to load taxonomy');
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const subCatsByParent = useMemo(() => {
    const map = new Map();
    for (const sc of subCategories) {
      const parentId = normalizeId(sc?.parentCategory?._id || sc?.parentCategory);
      const pid = parentId;
      if (!pid) continue;
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid).push(sc);
    }
    return map;
  }, [subCategories]);

  const products = productsFromStore;

  const productsBySubCategory = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const subId = normalizeId(p?.subCategory?._id || p?.subCategory);
      if (!subId) continue;
      if (!map.has(subId)) map.set(subId, []);
      map.get(subId).push(p);
    }
    for (const [k, v] of map.entries()) {
      v.sort((a, b) => (Number(b?.isPopular) ? 1 : 0) - (Number(a?.isPopular) ? 1 : 0) || (Number(b?.salesCount) || 0) - (Number(a?.salesCount) || 0));
      map.set(k, v);
    }
    return map;
  }, [products]);

  const scrollBy = (parentId, dir) => {
    const el = rowRefs.current[parentId];
    if (!el) return;
    const amount = Math.max(320, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <section className="px-4">
        <div className="mx-auto max-w-7xl py-6 text-sm font-semibold text-slate-400">Loading categories...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="px-4">
        <div className="mx-auto max-w-7xl py-6 text-sm font-semibold text-rose-300">{error}</div>
      </section>
    );
  }

  return (
    <section className="px-4">
      <div className="mx-auto max-w-7xl">
        {categories.map((c) => {
          const parentId = normalizeId(c?._id || c?.id);
          const subs = subCatsByParent.get(parentId) || [];

          // collect products for this category row by subcategories
          const rowProducts = [];
          for (const sc of subs) {
            const scId = normalizeId(sc?._id || sc?.id);
            const items = productsBySubCategory.get(scId) || [];
            for (const it of items) rowProducts.push(it);
          }

          const unique = new Map();
          for (const p of rowProducts) {
            const pid = normalizeId(p?._id || p?.id);
            if (!pid) continue;
            if (!unique.has(pid)) unique.set(pid, p);
          }
          const finalRowProducts = Array.from(unique.values()).slice(0, 24);

          if (!finalRowProducts.length) return null;

          return (
            <div key={parentId} className="mt-8 relative">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold tracking-tight">{c?.name || 'Category'}</h2>
                <button
                  type="button"
                  className="text-sm font-extrabold text-emerald-400 hover:underline"
                  onClick={() => dispatch(setSelectedCategory(c?.name || 'All'))}
                >
                  see all
                </button>
              </div>

              <div className="relative mt-4">
                <button
                  type="button"
                  aria-label="Scroll left"
                  onClick={() => scrollBy(parentId, -1)}
                  className="absolute left-[-10px] top-1/2 z-10 -translate-y-1/2 hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 border border-white/10 text-slate-100 hover:bg-slate-800/90"
                >
                  ‹
                </button>

                <div
                  ref={(node) => {
                    rowRefs.current[parentId] = node;
                  }}
                  className="scrollbar-hide flex items-center space-x-4 overflow-x-auto scroll-smooth relative pr-6"
                >
                  {finalRowProducts.map((p) => (
                    <div key={normalizeId(p?._id || p?.id)} className="flex-none w-[210px]">
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Scroll right"
                  onClick={() => scrollBy(parentId, 1)}
                  className="absolute right-[-10px] top-1/2 z-10 -translate-y-1/2 hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 border border-white/10 text-slate-100 hover:bg-slate-800/90"
                >
                  ›
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

