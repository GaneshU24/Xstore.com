import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const money = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/mine').then((res) => setOrders(res?.data?.orders || [])).catch((err) => setError(err?.response?.data?.message || 'Sign in to view orders'));
  }, []);

  return <section style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px', color: '#f8fafc' }}><p style={{ color: '#6ee7b7', fontWeight: 800 }}>ACCOUNT</p><h1 style={{ fontSize: 32, margin: '6px 0 22px' }}>Your orders</h1>{error ? <div style={panel}>{error}</div> : null}{!error && !orders.length ? <div style={panel}>No orders yet.</div> : <div style={{ display: 'grid', gap: 14 }}>{orders.map((order) => <article key={order._id} style={panel}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}><strong>Order {String(order._id).slice(-8)}</strong><span style={{ color: '#6ee7b7', fontWeight: 800 }}>{order.status}</span></div><p style={{ color: '#a7b0c0' }}>{order.items?.map((item) => `${item.title} x ${item.qty}`).join(', ')}</p><div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{order.payment?.method?.toUpperCase()} · {order.payment?.status}</span><strong>{money(order.financials?.total)}</strong></div></article>)}</div>}</section>;
}

const panel = { background: 'rgba(15,23,42,.7)', border: '1px solid rgba(148,163,184,.2)', borderRadius: 14, padding: 20 };
