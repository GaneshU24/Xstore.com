/* Xstore Project - Developed by I'M CODEX | Founder: Ganesh */

import React, { useMemo } from 'react';
import styles from './ProductList.module.css';

import ProductSection from '../ProductRecommendations/ProductSection';

export default function ProductList({ products }) {
  const baseProducts = Array.isArray(products) ? products : [];

  const tierData = useMemo(() => {
    const available = baseProducts.filter((product) => product.status !== 'disabled');
    const popular = [...available].sort((a, b) => Number(b.isPopular) - Number(a.isPopular));
    const categories = ['Dairy', 'Grocery', 'Food', 'Snacks', 'Health', 'Vegetables'];
    const sections = categories.map((category) => ({
      title: category,
      products: available.filter((product) => String(product.category || '').toLowerCase() === category.toLowerCase()).slice(0, 8),
    }));

    return { popular: popular.slice(0, 8), sections, all: available.slice(0, 12) };
  }, [baseProducts]);

  return (
    <section className={styles.productWrap}>
      <h2 className={styles.sectionTitle}>Products for you</h2>

      <div className="bg-transparent">
        <ProductSection title="Recommended" products={tierData.popular} seeAllPath="/category" />
        {tierData.sections.map((section) => (
          <ProductSection key={section.title} title={section.title} products={section.products} seeAllPath="/category" />
        ))}
        <ProductSection title="All products" products={tierData.all} seeAllPath="/category" />
      </div>
    </section>
  );
}


