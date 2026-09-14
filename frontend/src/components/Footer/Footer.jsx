import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const columns = [
  {
    title: 'Get to Know Us',
    links: [['About XSTORE', '/about'], ['Careers', '/jobs'], ['Press', '/about#contact'], ['Customer Reviews', '/about#story']],
  },
  {
    title: 'Make Money with Us',
    links: [['Become a Seller', '/seller'], ['Seller Dashboard', '/seller'], ['Affiliate Program', '/jobs'], ['Delivery Partners', '/delivery']],
  },
  {
    title: 'Customer Service',
    links: [['Help Center', '/customer-service'], ['Returns & Refunds', '/customer-service'], ['Track Orders', '/orders'], ['Contact Us', '/customer-service']],
  },
  {
    title: 'Policy',
    links: [['Terms of Use', '/security-policy'], ['Privacy Policy', '/security-policy'], ['Cookie Policy', '/security-policy'], ['Security', '/security-policy']],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          {columns.map((col) => (
            <div key={col.title} className={styles.col}>
              <div className={styles.colTitle}>{col.title}</div>
              <ul className={styles.list}>
                {col.links.map(([label, path]) => (
                  <li key={label} className={styles.item}>
                    <Link className={styles.link} to={path}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bottom}>
          <div className={styles.brand}>
            <span className={styles.brandX}>XSTORE</span>
            <span className={styles.brandIn}>in</span>
          </div>
          <div className={styles.copy}>
            Founded by <strong>Ganesh Tatyabhau Ushire</strong> • Hyperlocal Quick Commerce
          </div>
          <div className={styles.disclaimer}>© {new Date().getFullYear()} XSTORE. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}

