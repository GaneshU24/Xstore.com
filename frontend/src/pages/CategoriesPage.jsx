import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { normalizeProducts } from '../utils/product';
import ProductCard from '../components/ProductRecommendations/ProductCard';

const categories = ['Grocery', 'Kirana', 'Food', 'Vegetables', 'Fruits', 'Dairy', 'Bakery', 'Beverages', 'Medical / Health', 'Personal Care', 'Household', 'Electronics', 'Fashion', 'Home', 'Local Shops', 'Restaurants'];

export default function CategoriesPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('category') || 'All';
  const [products, setProducts] = useState([]);
  useEffect(() => { api.get('/products').then((response) => setProducts(normalizeProducts(response.data))).catch(() => setProducts([])); }, []);
  const visible = useMemo(() => selected === 'All' ? products : products.filter((product) => String(product.category || '').toLowerCase().includes(selected.toLowerCase().split(' / ')[0])), [products, selected]);
  return <section className="mx-auto max-w-7xl px-4 py-8 text-slate-100"><div className="mb-6"><p className="text-xs font-black tracking-widest text-emerald-300">DISCOVER</p><h1 className="mt-2 text-3xl font-black">Marketplace categories</h1></div><div className="flex gap-2 overflow-x-auto pb-4">{['All', ...categories].map((category) => <button type="button" key={category} onClick={() => setParams(category === 'All' ? {} : { category })} className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-bold ${selected === category ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-white/10 bg-white/5'}`}>{category}</button>)}</div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{visible.map((product) => <ProductCard key={product._id || product.id} product={product} />)}</div>{!visible.length ? <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-slate-300">No published products in this category yet.</div> : null}</section>;
}
