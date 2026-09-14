import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, clearCart, removeFromCart } from '../features/cart/cartSlice';
import styles from './CartPage.module.css';

const money = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((state) => state.cart?.cartItems || []);
  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 0), 0);

  return (
    <section className={styles.page}>
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>YOUR BASKET</p><h1>Cart</h1></div>
        {items.length ? <button type="button" onClick={() => dispatch(clearCart())} className={styles.secondaryButton}>Clear cart</button> : null}
      </div>
      {!items.length ? (
        <div className={styles.empty}><p>Your cart is empty.</p><Link to="/">Browse products</Link></div>
      ) : (
        <>
          <div className={styles.items}>
            {items.map((item) => (
              <article key={item.id} className={styles.item}>
                {item.image ? <img src={item.image} alt="" loading="lazy" /> : <div className={styles.imageFallback} aria-hidden="true" />}
                <div className={styles.itemInfo}><strong>{item.title}</strong><p>{money(item.price)} each</p></div>
                <div className={styles.quantity}>
                  <button type="button" onClick={() => dispatch(removeFromCart({ id: item.id }))} aria-label={`Decrease ${item.title}`}>−</button>
                  <strong>{item.quantity}</strong>
                  <button type="button" onClick={() => dispatch(addToCart(item))} aria-label={`Increase ${item.title}`}>+</button>
                </div>
                <strong className={styles.itemTotal}>{money(item.price * item.quantity)}</strong>
              </article>
            ))}
          </div>
          <div className={styles.summary}>
            <div><span>Subtotal</span><h2>{money(total)}</h2></div>
            <button type="button" onClick={() => navigate('/checkout')} className={styles.primaryButton}>Checkout</button>
          </div>
        </>
      )}
    </section>
  );
}
