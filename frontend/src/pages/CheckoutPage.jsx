import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../utils/api';
import { clearCart } from '../features/cart/cartSlice';
import styles from './CheckoutPage.module.css';

const money = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart?.cartItems || []);
  const user = useSelector((state) => state.auth?.user);
  const [address, setAddress] = useState({ line1: '', city: '', pincode: '', label: 'Home' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 0), 0), [items]);
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  const placeOrder = async (event) => {
    event.preventDefault();
    if (!user) return setError('Please sign in before placing an order.');
    if (!items.length) return setError('Your cart is empty.');
    setSubmitting(true);
    setError('');
    try {
      await api.post('/orders', {
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        address,
        paymentMethod,
        idempotencyKey: `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      });
      dispatch(clearCart());
      navigate('/orders');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>SECURE CHECKOUT</p><h1>Delivery and payment</h1>
      <div className={styles.steps} aria-label="Checkout progress"><span className={styles.active}>1 Address</span><span>2 Items</span><span>3 Payment</span></div>
      <form onSubmit={placeOrder} className={styles.layout}>
        <div className={styles.panel}>
          <h2>Delivery address</h2>
          {['line1', 'city', 'pincode'].map((field) => <label key={field} className={styles.label}>{field === 'line1' ? 'Address' : field[0].toUpperCase() + field.slice(1)}<input required value={address[field]} onChange={(e) => setAddress({ ...address, [field]: e.target.value })} /></label>)}
          <h2 className={styles.subheading}>Payment method</h2>
          <label className={styles.choice}><input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} /> Cash on delivery</label>
          <label className={styles.choice}><input type="radio" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} /> Online payment (gateway pending)</label>
          {paymentMethod === 'online' ? <p className={styles.warning}>Online payments require gateway credentials and server verification before confirmation.</p> : null}
          {error ? <p className={styles.error} role="alert">{error}</p> : null}
        </div>
        <aside className={styles.panel}><h2>Order total</h2><div className={styles.row}><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className={styles.row}><span>Delivery</span><strong>{money(deliveryFee)}</strong></div><hr /><div className={styles.row}><strong>Total</strong><strong>{money(total)}</strong></div><button disabled={submitting} type="submit" className={styles.submit}>{submitting ? 'Placing...' : 'Place order'}</button></aside>
      </form>
    </section>
  );
}
