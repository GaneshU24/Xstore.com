import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleSidebar } from '../../features/auth/authSlice';
import styles from './SubNavbar.module.css';

export default function SubNavbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const categories = [
    "Chicken, Meat & Fish",
    "Pet Care",
    "Baby Care",
    "Magazines",
    "Sweet Tooth",
    "Tea, Coffee & Health Drinks",
    "Beauty & Cosmetics",
    "Dairy, Bread & Eggs",
    "Breakfast & Instant Food",
    "Atta, Rice & Dal",
    "Cleaning Essentials",
    "Digital Goods",
    "Personal Care",
    "Organic & Gourmet",
    "Paan Corner",
    "Pharma & Wellness",
    "Cold Drinks & Juices",
    "Ice Cream & Frozen Desserts",
    "Bakery & Biscuits",
    "Sauces & Spreads",
    "Munchies",
    "Home & Office",
    "Vegetables & Fruits",
    "Masala, Oil & More",
    "Toys & Games",
    "Books",
    "Stores",
    "E-Cards",
  ];

  const onCategoryClick = (cat) => {
    navigate(`/categories?category=${encodeURIComponent(cat)}`);
  };

  return (
    <div className={styles.subNavbarContainer}>
      <button
        type="button"
        className={styles.allButton}
        onClick={() => dispatch(toggleSidebar(true))}
      >
        <span className={styles.burgerIcon} aria-hidden="true">
          ☰
        </span>{' '}
        All
      </button>

      <div className={styles.scrollWrapper}>
        {categories.map((cat) => (
          <span
            key={cat}
            className={styles.navItem}
            role="link"
            tabIndex={0}
            onClick={() => onCategoryClick(cat)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onCategoryClick(cat);
            }}
          >
            {cat}
          </span>
        ))}
      </div>
    </div>
  );
}

