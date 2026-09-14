/* Developed by I'M CODEX */

import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import styles from './ProductSection.module.css';

export default function ProductSection({ title, products, seeAllPath }) {
  if (!products || products.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <div>
          {seeAllPath ? (
            <Link to={seeAllPath} className={styles.seeAll}>
              see all
            </Link>
          ) : null}
        </div>
      </div>

      <div className={styles.row}>
        {products.map((p) => (
          <div key={p?._id ?? p?.id}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

