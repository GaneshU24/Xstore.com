import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductRecommendations/ProductCard';
import { normalizeProducts } from '../utils/product';
import styles from './ShopDetailPage.module.css';

export default function ShopDetailPage() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    let active = true;
    api.get(`/shops/${encodeURIComponent(id)}`).then((response) => {
      if (!active) return;
      setShop(response.data.shop);
      setProducts(normalizeProducts(response.data.products));
      setState({ loading: false, error: '' });
    }).catch((error) => {
      if (active) setState({ loading: false, error: error?.response?.data?.message || 'This shop could not be loaded.' });
    });
    return () => { active = false; };
  }, [id]);

  if (state.loading) return <section className={styles.state}>Loading shop...</section>;
  if (state.error) return <section className={`${styles.state} ${styles.error}`} role="alert">{state.error} <Link to="/my-shops">Back to My Shops</Link></section>;

  const shopName = shop?.shopDetails?.shopName || shop?.name || 'Shop';
  return <section className={styles.page}><header className={styles.header}><div className={styles.logo} aria-hidden="true">{shopName.slice(0, 1).toUpperCase()}</div><div><p className={styles.eyebrow}>XSTORE SHOP</p><h1>{shopName}</h1><p>{shop?.shopDetails?.address || 'Local commerce partner'}</p></div><span className={shop?.isApproved === false ? styles.pending : styles.approved}>{shop?.isApproved === false ? 'Pending approval' : 'Approved shop'}</span></header><div className={styles.sectionHeading}><h2>Products from this shop</h2><span>{products.length} items</span></div>{products.length ? <div className={styles.grid}>{products.map((product) => <ProductCard key={product._id || product.id} product={product} />)}</div> : <div className={styles.empty}>This shop has not published products yet.</div>}</section>;
}
