import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import SellerDashboard from './SellerDashboard';

export default function AdminPage() {
  const [overview, setOverview] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/overview').then((response) => setOverview(response.data.counts)).catch((err) => setError(err?.response?.data?.message || 'Admin authorization required')); }, []);
  return <section className="mx-auto max-w-7xl px-4 py-8 text-slate-100"><div className="flex items-center justify-between"><Link to="/" className="font-black text-emerald-300">← Return home</Link><span className="text-xs font-black tracking-widest text-emerald-300">ADMIN PANEL</span></div><h1 className="mt-4 text-3xl font-black">Platform operations</h1>{error ? <p className="mt-5 text-rose-300">{error}</p> : null}<div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{Object.entries(overview || {}).map(([key, value]) => <div className="rounded-2xl border border-white/10 bg-white/5 p-4" key={key}><span className="text-xs uppercase text-slate-400">{key}</span><strong className="mt-2 block text-2xl">{value}</strong></div>)}</div><div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5"><h2 className="text-xl font-black">Product management</h2><p className="mt-2 text-slate-400">Admin product creation and inventory controls use the same protected seller product API.</p><SellerDashboard /></div></section>;
}
