import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../utils/api';
import { Link, useNavigate } from 'react-router-dom';

import { setHyperlocalLocation } from '../../features/auth/authSlice';
import { setSelectedCategory, setLoading, setError } from '../../features/products/productsSlice';
import styles from './Navbar.module.css';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth?.user);
  const cartItems = useSelector((state) => state.cart?.cartItems ?? state.cart?.items ?? []);

  const location = user?.deliveryLocation;
  const displayLocation = location?.pincode ? `${location.city} ${location.pincode}` : 'Update location';

  const [query, setQuery] = useState('');
  const shouldSearchNow = useMemo(() => query.trim().length >= 2, [query]);

  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const handleSearch = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      const q = query.trim();
      if (!q) return;

      try {
        dispatch(setLoading(true));
        const res = await axios.get(`/products/search?query=${encodeURIComponent(q)}`);
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        dispatch(setError(''));
        navigate(`/search?q=${encodeURIComponent(q)}`);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Search API Connection Error:', err);
        dispatch(setError(err?.message || 'Search failed'));
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch, navigate, query]
  );

  const handleInputChange = async (val) => {
    setQuery(val);
    if (val.trim().length > 1) {
      try {
        const response = await axios.get(`/products/search?query=${encodeURIComponent(val)}`);
        const items = response.data.items || response.data || [];
        setSuggestions(items);
        setShowDropdown(items.length > 0);
      } catch (error) {
        setSuggestions([]);
        setShowDropdown(false);
      }
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
  };


  const triggerSearch = useCallback(
    (e) => {
      if (e?.type === 'keydown') {
        if (e.key !== 'Enter') return;
      }
      if (!shouldSearchNow) return;
      handleSearch(e);
    },
    [handleSearch, shouldSearchNow]
  );

  useEffect(() => {
    if (!query) return;
    const t = window.setTimeout(() => {
      if (shouldSearchNow) {
        handleSearch();
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [query, shouldSearchNow, handleSearch]);

  const onClickUpdateLocation = useCallback(() => {
    const proceed = window.confirm(
      'Update delivery location using your current device location?\n\nThis will update your delivery address and fetch nearby products.'
    );
    if (!proceed) return;

    if (!window.navigator?.geolocation) {
      window.alert('Geolocation is not supported in this browser.');
      return;
    }

    window.navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const geoData = await geoRes.json();

          const pincode = geoData?.address?.postcode || '';
          const city =
            geoData?.address?.city ||
            geoData?.address?.town ||
            geoData?.address?.village ||
            '';
          const formattedAddress = geoData?.display_name || '';

          dispatch(
            setHyperlocalLocation({
              address: formattedAddress || (pincode ? pincode : ''),
              coordinates: [Number(longitude), Number(latitude)],
            })
          );

          const token = window.localStorage.getItem('token');
          if (token) {
            await axios.put('/user/update-location', {
              pincode,
              city,
              coordinates: [Number(longitude), Number(latitude)],
              formattedAddress,
            });
          } else {
            // If no token exists, still set a category seed so product feed can render.
            dispatch(setSelectedCategory('All'));
          }
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Update location failed:', err);
          window.alert('Failed to update location. Please try again.');
        }
      },
      (error) => {
        // eslint-disable-next-line no-console
        console.error('Geolocation error:', error);
        window.alert('Location access denied or error occurred.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }, [dispatch]);

  const cartCount = Array.isArray(cartItems)
    ? cartItems.reduce((sum, it) => sum + (Number(it?.quantity) || 0), 0)
    : 0;

  return (
    <header className={styles.mainNavbar}>
      <div className={styles.navLeft}>
        <Link to="/" className={styles.logo}>
          xstore<span className={styles.in}>.in</span>
        </Link>

        <button type="button" className={styles.locationButton} onClick={onClickUpdateLocation}>
          <div className={styles.pinIcon} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
          <div className={styles.locationText}>
            <span className={styles.label}>Delivering to</span>
            <span className={styles.address}>{displayLocation}</span>
            <span className={styles.updateAction}>Update location</span>
          </div>
        </button>
      </div>

      <div className={styles.navCenter}>
        <div className={styles.searchBox} style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Search XStore.in"
            className={styles.searchInput}
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') triggerSearch(e);
            }}
            onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          />
          <button className={styles.searchBtn} type="button" onClick={(e) => triggerSearch(e)}>
            Search
          </button>

          {showDropdown && suggestions.length > 0 && (
            <ul
              className={styles.suggestionsDropdown}
              style={{
                display: suggestions.length > 0 ? 'block' : 'none',
                minHeight: '50px',
                background: '#fff',
              }}
            >
              {suggestions.map((item, idx) => (
                <li
                  key={item?._id || item?.id || idx}
                  className={styles.suggestionItem}
                  onClick={() => {
                    setQuery(item.title || item.name || '');
                    setShowDropdown(false);

                    navigate(`/product/${item?._id || item?.id}`);
                  }}
                >
                  <span className={styles.suggestName}>{item.title || item.name}</span>
                  <span className={styles.suggestCat}>
                    in {item.subCategory || 'Products'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>


      <div className={styles.navRight}>
        <Link to="/my-shops" className={styles.navRightItem}>
          <span className={styles.navRightLabel}>My Shops</span>
        </Link>

        <Link to="/orders" className={styles.navRightItem}>
          <span className={styles.navRightLabel}>Orders</span>
        </Link>

        <Link to="/my-shops" className={styles.navRightItem}>
          <span className={styles.navRightLabel}>{user ? user.name || 'Account' : 'Sign in'}</span>
        </Link>

        <Link to="/about" className={styles.navRightItem}>
          <span className={styles.navRightLabel}>About Xstore</span>
        </Link>

        <Link to="/cart" className={styles.cartBtn} aria-label="Cart">
          <strong>Cart</strong>
          <span className={styles.cartCount} aria-hidden="true">
            {cartCount}
          </span>
        </Link>
      </div>

    </header>
  );
}

