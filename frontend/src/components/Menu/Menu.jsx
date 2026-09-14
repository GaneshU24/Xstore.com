import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toggleSidebar } from '../../features/auth/authSlice.js';
import styles from './Menu.module.css';

const links = [
  ['Home', '/'],
  ['Cart', '/cart'],
  ['Orders', '/orders'],
  ['Categories', '/categories'],
  ['Daily Order', '/daily-order'],
  ['Seller Dashboard', '/seller'],
  ['Delivery Partner', '/delivery'],
  ['Customer Service', '/customer-service'],
  ['Jobs', '/jobs'],
  ['About Xstore', '/about'],
  ['Security & Policy', '/security-policy'],
];

export default function Menu() {
  const dispatch = useDispatch();
  const { sidebarOpen, user } = useSelector((state) => state.auth || {});
  const close = () => dispatch(toggleSidebar(false));
  const visibleLinks = user?.role === 'admin' ? [...links, ['Admin Panel', '/admin']] : links;

  return <aside className={styles.wrap} data-open={sidebarOpen ? '1' : '0'} aria-hidden={!sidebarOpen}>
    <div className={styles.backdrop} onClick={close} role="button" tabIndex={-1} aria-label="Close menu" />
    <nav className={styles.drawer} aria-label="XStore menu">
      <div className={styles.drawerHeader}><div className={styles.drawerTitle}>XStore Menu</div><button type="button" className={styles.closeBtn} onClick={close} aria-label="Close menu">X</button></div>
      <div className={styles.links}>{visibleLinks.map(([label, path]) => <Link key={path} className={styles.item} to={path} onClick={close}>{label}</Link>)}</div>
      <div className={styles.footer}><div className={styles.footerLine}>Founded by <strong>Ganesh Tatyabhau Ushire</strong></div><div className={styles.footerSub}>Hyperlocal Quick Commerce</div></div>
    </nav>
  </aside>;
}
