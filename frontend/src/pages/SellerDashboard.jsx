import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const initialForm = { name: '', description: '', category: 'Grocery', subCategory: '', brand: '', price: '', mrp: '', unit: '1 pc', stock: '', sku: '', image: '', pincode: '411016', deliveryMinutes: 15, returnPolicy: 'Returns accepted within 7 days' };
const money = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadProducts = () => api.get('/products/seller/mine').then((res) => setProducts(res?.data?.items || [])).catch((err) => setError(err?.response?.data?.message || 'Seller access required'));
  useEffect(() => { loadProducts(); }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError(''); setMessage('');
    try {
      await api.post('/products', { ...form, price: Number(form.price), mrp: Number(form.mrp), stock: Number(form.stock), images: [form.image] });
      setForm(initialForm); setMessage('Product published.'); loadProducts();
    } catch (err) { setError(err?.response?.data?.message || 'Product could not be published'); }
  };
  const disable = async (id) => { await api.delete(`/products/${id}`); loadProducts(); };
  const changeStock = async (product) => { const stock = window.prompt('New stock quantity', String(product.stock)); if (stock == null) return; await api.put(`/products/${product._id}`, { ...product, price: product.price, mrp: product.mrp || product.price, stock: Number(stock), images: product.images || [product.image] }); loadProducts(); };

  return <section style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px', color: '#f8fafc' }}><p style={{ color: '#6ee7b7', fontWeight: 800 }}>SELLER CONSOLE</p><h1 style={{ fontSize: 32, margin: '6px 0 22px' }}>My shop</h1><div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 18 }}><form onSubmit={submit} style={panel}><h2>Add product</h2>{['name', 'description', 'category', 'subCategory', 'brand', 'price', 'mrp', 'unit', 'stock', 'sku', 'image', 'pincode', 'deliveryMinutes', 'returnPolicy'].map((field) => <label key={field} style={label}>{field}<input required={['name', 'description', 'category', 'price', 'mrp', 'stock', 'image'].includes(field)} name={field} value={form[field]} onChange={update} style={input} /></label>)}{error ? <p style={{ color: '#fca5a5' }}>{error}</p> : null}{message ? <p style={{ color: '#6ee7b7' }}>{message}</p> : null}<button type="submit" style={button}>Publish product</button></form><div><h2>Inventory</h2>{!products.length ? <div style={panel}>No seller products yet.</div> : products.map((product) => <article key={product._id} style={{ ...panel, marginBottom: 12 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><strong>{product.name}</strong><span style={{ color: product.status === 'disabled' ? '#fca5a5' : '#6ee7b7' }}>{product.status}</span></div><p style={{ color: '#a7b0c0' }}>{money(product.price)} · stock {product.stock} · {product.sku}</p><button type="button" onClick={() => changeStock(product)} style={smallButton}>Update stock</button>{product.status !== 'disabled' ? <button type="button" onClick={() => disable(product._id)} style={{ ...smallButton, marginLeft: 8 }}>Disable</button> : null}</article>)}</div></div></section>;
}

const panel = { background: 'rgba(15,23,42,.7)', border: '1px solid rgba(148,163,184,.2)', borderRadius: 14, padding: 20 };
const label = { display: 'grid', gap: 6, marginTop: 10, color: '#cbd5e1', fontWeight: 700 };
const input = { width: '100%', padding: 10, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#fff' };
const button = { border: 0, borderRadius: 10, padding: 12, marginTop: 16, background: '#34d399', color: '#052e16', fontWeight: 900, cursor: 'pointer' };
const smallButton = { border: '1px solid #475569', borderRadius: 8, padding: '7px 10px', background: '#1e293b', color: '#e2e8f0', fontWeight: 800, cursor: 'pointer' };
