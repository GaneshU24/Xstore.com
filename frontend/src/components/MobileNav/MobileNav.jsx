import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import styles from './MobileNav.module.css';

const items = [
  ['Home', '/', '⌂'],
  ['Categories', '/categories', '▦'],
  ['Search', '/search', '⌕'],
  ['Orders', '/orders', '◷'],
  ['Cart', '/cart', '🛒'],
];

export default function MobileNav() {
  const location = useLocation();
  const totalQuantity = useSelector((state) => state.cart?.totalQuantity || 0);
  return <nav className={styles.nav} aria-label="Mobile navigation">
    {items.map(([label, path, icon]) => {
      const active = path === '/' ? location.pathname === path : location.pathname.startsWith(path);
      return <Link key={path} to={path} className={`${styles.item} ${active ? styles.active : ''}`} aria-current={active ? 'page' : undefined}>
        <span className={styles.icon} aria-hidden="true">{icon}</span><span>{label}</span>{label === 'Cart' && totalQuantity > 0 ? <b>{totalQuantity}</b> : null}
      </Link>;
    })}
    <Link to="/login" className={`${styles.item} ${location.pathname === '/login' ? styles.active : ''}`} aria-current={location.pathname === '/login' ? 'page' : undefined}>
      <span className={styles.icon} aria-hidden="true">◎</span><span>Account</span>
    </Link>
  </nav>;
}
