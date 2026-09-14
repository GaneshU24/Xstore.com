import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { fetchProductById, setSelectedCategory } from '../../features/products/productsSlice';
import { addToCart } from '../../features/cart/cartSlice';
import styles from './ProductDetails.module.css';
import { getProductImage } from '../../utils/product.js';

function formatPrice(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return '₹0';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

function Stars({ rating = 4.2 }) {
  const full = Math.floor(rating);
  const frac = rating - full;
  const half = frac >= 0.5;
  const total = 5;

  return (
    <div className={styles.stars} aria-label={`Rating ${rating} out of 5`}>
      {Array.from({ length: total }).map((_, i) => {
        const isFull = i < full;
        const isHalf = i === full && half;
        return (
          <span
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            className={isFull ? styles.starFull : isHalf ? styles.starHalf : styles.starEmpty}
          >
            ★
          </span>
        );
      })}
      <span className={styles.ratingText}>{rating.toFixed(1)}</span>
    </div>
  );
}

function SectionHeader({ title, onSeeAll }) {
  return (
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitle}>{title}</div>
      <button type="button" className={styles.seeAllBtn} onClick={onSeeAll}>
        see all
      </button>
    </div>
  );
}

function MicroCard({ product, onAdd }) {
  const { cartItems } = useSelector((s) => s.cart || {});
  const cart = Array.isArray(cartItems) ? cartItems : [];
  const productId = product?._id ?? product?.id;
  const inCart = cart.find((x) => x.id === productId);
  const qty = inCart?.quantity || 0;

  return (
    <div className={styles.microCard}>
      <div className={styles.microImgWrap}>
        {product?.image ? (
          <img className={styles.microImg} src={getProductImage(product)} alt={product?.title || 'product'} />
        ) : (
          <div className={styles.microImgFallback} aria-hidden="true" />
        )}
      </div>
      <div className={styles.microBody}>
        <div className={styles.microTitle}>{product?.title || product?.brand || 'Product'}</div>
        <div className={styles.microPriceRow}>
          <span className={styles.microPrice}>{formatPrice(product?.price)}</span>
          {product?.mrp != null && Number(product.mrp) > 0 && Number(product.mrp) !== Number(product?.price) ? (
            <span className={styles.microMrp}>{formatPrice(product.mrp)}</span>
          ) : null}
        </div>

        <div className={styles.microCta}>
          {qty > 0 ? (
            <div className={styles.counter}>
              <button
                type="button"
                className={styles.counterBtn}
                onClick={() => {
                  onAdd(product, -1);
                }}
                aria-label="Decrease quantity"
              >
                [-]
              </button>
              <div className={styles.qty}>{qty}</div>
              <button
                type="button"
                className={styles.counterBtn}
                onClick={() => {
                  onAdd(product, +1);
                }}
                aria-label="Increase quantity"
              >
                [+]
              </button>
            </div>
          ) : (
            <button type="button" className={styles.addOutlineBtn} onClick={() => onAdd(product, +1)}>
              ADD
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const dispatch = useDispatch();
  const { id } = useParams();

  const products = useSelector((s) => s.products?.items || []);
  const selectedProduct = useSelector((s) => s.products?.selectedProduct);

  useEffect(() => {
    if (id) dispatch(fetchProductById(id));
  }, [dispatch, id]);

  const product = useMemo(() => {
    if (!id) return null;
    const match = products.find((p) => String(p?._id ?? p?.id) === String(id));
    return selectedProduct && String(selectedProduct?._id || selectedProduct?.id) === String(id)
      ? selectedProduct
      : match || null;
  }, [id, products, selectedProduct]);
  const productImage = getProductImage(product);

  const [qty, setQty] = useState(1);

  const related = useMemo(() => {
    const cat = product?.category || '';
    const filtered = cat ? products.filter((p) => p?.category === cat && p?.title !== product?.title) : [];
    return filtered.slice(0, 12);
  }, [product, products]);

  const byCategory = useMemo(() => {
    const buckets = {
      'Mouth fresheners': [],
      'Cold Drinks & Juices': [],
      Snacks: [],
      Dairy: [],
      'Bread & Eggs': [],
    };

    for (const p of products) {
      const c = p?.category;
      if (!c) continue;
      if (buckets[c]) buckets[c].push(p);
    }

    return buckets;
  }, [products]);

  const deliveryPincode = useSelector((s) => s.auth?.currentLocation?.address);

  const handleAdd = (prod, delta) => {
    if (!prod) return;
    if (delta > 0) {
      dispatch(addToCart({
        id: prod?._id ?? prod?.id,
        title: prod?.title,
        price: prod?.price,
        image: getProductImage(prod),
        deliveryMinutes: prod?.deliveryMinutes ?? 19,
        weight: prod?.weight,
        stock: prod?.stock,
        seller: prod?.seller,
        shop: prod?.shop,
        mrp: prod?.mrp,
      }));
    }
    // delta < 0: handled by existing ProductCard logic; here keep safe by not implementing since
    // the detailed page uses same counter UI pattern.
  };

  return (
    <div className={styles.page}>
      <div className={styles.topWrap}>
        <div className={styles.gallery}>
          <div className={styles.thumbStrip}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={styles.thumb}>
                {productImage ? (
                  <img className={styles.thumbImg} src={productImage} alt={`${product?.name || 'Product'} thumbnail`} />
                ) : (
                  <div className={styles.thumbFallback} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>

          <div className={styles.mainImgWrap}>
            <div className={styles.aiBadge}>AI-powered</div>
            {productImage ? (
              <img
                className={styles.mainImg}
                src={productImage}
                alt={product?.title || 'Product'}
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className={styles.mainImgFallback} aria-hidden="true" />
            )}
          </div>
        </div>

        <div className={styles.detailsMid}>
          <h1 className={styles.title}>{product?.title || 'Product details'}</h1>
          <Stars rating={product?.rating ?? 4.3} />

          <div className={styles.dealBanner}>Limited time deal</div>

          <div className={styles.priceBlock}>
            <div className={styles.priceMain}>{formatPrice(product?.price)}</div>
            <div className={styles.priceSub}>
              <span className={styles.historyLink}>Price History</span>
            </div>
          </div>

          {product?.mrp != null && Number(product.mrp) > 0 ? (
            <div className={styles.mrpRow}>
              <span className={styles.mrpLabel}>M.R.P</span>
              <span className={styles.mrpValue}>{formatPrice(product.mrp)}</span>
            </div>
          ) : null}

          <div className={styles.offerGrid}>
            <div className={styles.offerCard}>Bank Offer: 10% Cashback</div>
            <div className={styles.offerCard}>Cashback: Up to ₹50</div>
            <div className={styles.offerCard}>No cost EMI</div>
            <div className={styles.offerCard}>Extra savings</div>
          </div>
        </div>

        <div className={styles.checkoutCard}>
          <div className={styles.stockRow}>
            <div className={styles.stockDot} aria-hidden="true" />
            <div className={styles.stockText}>In stock</div>
          </div>

          <div className={styles.pincodeTrack}>
            <div className={styles.pincodeTitle}>Delivery</div>
            <div className={styles.pincodeValue}>{deliveryPincode ? String(deliveryPincode) : 'Pune 411016'}</div>
          </div>

          <div className={styles.qtyRow}>
            <label className={styles.qtyLabel}>Quantity</label>
            <select
              className={styles.qtySelect}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            >
              {Array.from({ length: 9 }).map((_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className={styles.addToCartBtn}
            onClick={() => {
              if (!product) return;
              dispatch(addToCart({
                id: product?._id ?? product?.id,
                title: product?.title,
                price: product?.price,
                image: productImage,
                deliveryMinutes: product?.deliveryMinutes ?? 19,
                weight: product?.weight,
              }));
            }}
          >
            Add to cart
          </button>

          <button type="button" className={styles.buyNowBtn}>
            Buy Now
          </button>
        </div>
      </div>

      <div className={styles.relatedWrap}>
        {Object.keys(byCategory).map((k) => {
          const items = byCategory[k] || [];
          if (!items.length) return null;

          return (
            <div key={k} className={styles.section}>
              <SectionHeader
                title={k}
                onSeeAll={() => dispatch(setSelectedCategory(k))}
              />
              <div className={styles.scrollRow}>
                {items.slice(0, 14).map((p) => (
                  <div key={String(p?._id ?? p?.id)} className={styles.microWrap}>
                    <MicroCard product={p} onAdd={(prod, delta) => {
                      if (delta > 0) {
                        dispatch(addToCart({
                          id: prod?._id ?? prod?.id,
                          title: prod?.title,
                          price: prod?.price,
                          image: getProductImage(prod),
                          deliveryMinutes: prod?.deliveryMinutes ?? 19,
                          weight: prod?.weight,
                        }));
                      }
                    }} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {related.length ? (
          <div className={styles.section}>
            <SectionHeader title={product?.category || 'Related'} onSeeAll={() => dispatch(setSelectedCategory(product?.category || 'All'))} />
            <div className={styles.scrollRow}>
              {related.map((p) => (
                <div key={String(p?._id ?? p?.id)} className={styles.microWrap}>
                  <MicroCard
                    product={p}
                    onAdd={(prod, delta) => {
                      if (delta > 0) {
                        dispatch(addToCart({
                          id: prod?._id ?? prod?.id,
                          title: prod?.title,
                          price: prod?.price,
                          image: getProductImage(prod),
                          deliveryMinutes: prod?.deliveryMinutes ?? 19,
                          weight: prod?.weight,
                        }));
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

