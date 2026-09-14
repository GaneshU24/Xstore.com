/* Developed by I'M CODEX */

import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart, removeFromCart } from '../../features/cart/cartSlice';
import { getProductImage, PRODUCT_PLACEHOLDER } from '../../utils/product.js';
import styles from '../ProductCard/ProductCard.module.css';

function formatPrice(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return '₹0';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

function Stars({ rating, reviewsCount }) {
  const r = Number(rating) || 0;
  const full = Math.floor(r);
  const frac = r - full;
  const half = frac >= 0.5;
  const totalStars = 5;

  return (
    <div className={styles.ratingRow}>
      <div className={styles.stars} aria-label={`Rating ${r} out of 5`}>
        {Array.from({ length: totalStars }).map((_, i) => {
          const starIndex = i + 1;
          const filled = starIndex <= full;
          const isHalf = !filled && half && starIndex === full + 1;

          return (
            <span
              key={i}
              className={filled || isHalf ? styles.star : styles.starMuted}
              aria-hidden="true"
            >
              {filled ? '★' : isHalf ? '★' : '★'}
            </span>
          );
        })}
      </div>

      <div className={styles.ratingText}>
        {r.toFixed(1)} ({reviewsCount ?? 0})
      </div>
    </div>
  );
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((s) => s.cart?.cartItems || []);

  const pid = product?._id ?? product?.id;

  const cartItem = useMemo(() => cartItems.find((x) => x.id === pid), [cartItems, pid]);
  const qty = cartItem?.quantity || 0;

  const price = product?.price;
  const mrp = product?.mrp;
  const deliveryMinutes = product?.deliveryMinutes ?? 19;

  const title = product?.title || product?.name || 'Product';
  const brand = product?.brand || product?.category || '';

  const discountPct = product?.discountPct ?? null;
  const hasLightning = Boolean(product?.feature?.show);

  const stockQty = Number(product?.stock ?? 1);
  const inStock = stockQty > 0;

  const quantityText = product?.quantityText || '';
  const image = getProductImage(product);

  const onAdd = (e) => {
    e?.stopPropagation?.();
    if (!pid) return;
    dispatch(
      addToCart({
        id: pid,
        title: product?.title,
        price: product?.price,
        image: product?.image,
        deliveryMinutes,
        weight: product?.weight,
        stock: product?.stock,
        seller: product?.seller,
        shop: product?.shop,
        mrp: product?.mrp,
      })
    );
  };

  const onMinus = (e) => {
    e?.stopPropagation?.();
    if (!pid) return;
    dispatch(removeFromCart({ id: pid }));
  };

  const verified = product?.isVerifiedFulfillment ?? false;

  return (
    <article className={styles.card}>
      {discountPct != null ? (
        <div className={`${styles.badge} ${styles.discount}`}>
          {discountPct}% OFF
        </div>
      ) : null}

      {hasLightning ? (
        <div className={`${styles.badge} ${styles.feature}`}>
          ⚡ FEATURE
        </div>
      ) : null}

      <button
        type="button"
        className={styles.imageButton}
        onClick={() => navigate(`/product/${pid}`)}
        aria-label={`View ${title}`}
      >
        <div className={`${styles.badge} ${styles.delivery}`}>
          ⚡ {deliveryMinutes} MINS
        </div>

        <img
          src={image}
          alt={title}
          loading="lazy"
          className={styles.image}
          onError={(event) => {
            if (event.currentTarget.src !== PRODUCT_PLACEHOLDER) event.currentTarget.src = PRODUCT_PLACEHOLDER;
          }}
        />
      </button>

      <div className={styles.body}>
        <button
          type="button"
          className={styles.title}
          onClick={() => navigate(`/product/${pid}`)}
        >
          {title}
        </button>
        {brand ? <div className={styles.brand}>{brand}</div> : null}

        <div className={styles.ratingWrap}>
          <Stars rating={product?.rating} reviewsCount={product?.reviewsCount} />
        </div>

        {quantityText ? (
          <div className={styles.quantity}>{quantityText}</div>
        ) : null}

        <div className={styles.priceRow}>
          <div className={styles.price}>{formatPrice(price)}</div>
          {mrp != null && Number(mrp) > 0 && Number(mrp) !== Number(price) ? (
            <div className={styles.mrp}>{formatPrice(mrp)}</div>
          ) : null}
        </div>

        <div className={styles.metaRow}>
          <div className={styles.meta}>
            {verified ? (
                <span className={`${styles.status} ${styles.verified}`}>
                Verified
              </span>
            ) : (
                <span className={`${styles.status} ${styles.neutral}`}>
                Delivery
              </span>
            )}
          </div>

          <div className={styles.meta}>{product?.geoTag ? product.geoTag : ''}</div>
        </div>

        <div className={styles.actionWrap}>
          {qty === 0 ? (
            <button
              type="button"
              onClick={onAdd}
              disabled={!inStock}
              className={styles.addButton}
            >
              ADD
            </button>
          ) : (
            <div className={styles.counter}>
              <button
                type="button"
                onClick={onMinus}
                className={styles.counterButton}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <div className={styles.count}>{qty}</div>
              <button
                type="button"
                onClick={onAdd}
                disabled={!inStock}
                className={styles.counterButton}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

