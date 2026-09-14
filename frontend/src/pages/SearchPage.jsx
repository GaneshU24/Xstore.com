import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductRecommendations/ProductCard';
import { searchProducts, clearSearchResults } from '../features/products/productsSlice';
import styles from './SearchPage.module.css';

export default function SearchPage() {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const results = useSelector((state) => state.products?.searchResults || []);
  const loading = useSelector((state) => state.products?.loading);
  const error = useSelector((state) => state.products?.error);

  useEffect(() => {
    if (query.length >= 2) dispatch(searchProducts(query));
    else dispatch(clearSearchResults());
  }, [dispatch, query]);

  return <section className={styles.page}>
    <div className={styles.heading}><p className={styles.eyebrow}>SEARCH XSTORE</p><h1>{query ? `Results for “${query}”` : 'Find products for your day'}</h1><p>Search products by name, brand, category or description.</p></div>
    {loading ? <div className={styles.state}>Finding the right products...</div> : error ? <div className={`${styles.state} ${styles.error}`} role="alert">{error}</div> : query.length < 2 ? <div className={styles.state}>Enter at least two characters to search.</div> : results.length === 0 ? <div className={styles.state}>No products matched this search. <Link to="/categories">Browse categories</Link></div> : <div className={styles.grid}>{results.map((product) => <ProductCard key={product._id || product.id} product={product} />)}</div>}
  </section>;
}
