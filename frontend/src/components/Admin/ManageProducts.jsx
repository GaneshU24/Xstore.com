import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../../features/cart/cartSlice'; // Apne actual slice path ke hisab se verify kar lena bff

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  // Safe field destructuring
  const productId = product?._id || product?.id;
  const title = product?.name || product?.title || 'Xstore Product';
  const price = Number(product?.price || 0);
  const mrp = Number(product?.mrp || price);
  const stockQty = Number(product?.stock ?? 1);
  const deliveryMinutes = product?.deliveryMinutes || 15;
  const imageSrc = product?.image || '';

  // Redux Cart State Management
  const cartItems = useSelector((state) => state.cart?.items || []);
  const currentCartItem = cartItems.find((item) => (item._id || item.id) === productId);
  const quantity = currentCartItem ? currentCartItem.quantity : 0;

  // 100% Offline SVG Fallback Buffer (Bina internet ke chalega, ERR_CONNECTION_CLOSED bypass)
  const offlinePlaceholder = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect width="100%" height="100%" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="14">Xstore Image</text></svg>`;

  const handleImageError = (e) => {
    if (e.target.src !== offlinePlaceholder) {
      e.target.src = offlinePlaceholder;
    }
  };

  return (
    <div
      className="_Xstore_productWrap_$1cbg0_1__"
      style={{
        backgroundColor: '#0f172a',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '1rem',
        padding: '1rem',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Media Top Section */}
      <div style={{ position: 'relative', marginBottom: '0.75rem', textAlign: 'center' }}>
        <span style={{
          position: 'absolute',
          top: '0.25rem',
          left: '0.25rem',
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          border: '1px solid rgba(52, 211, 153, 0.4)',
          color: '#34d399',
          fontSize: '0.65rem',
          fontWeight: '800',
          padding: '0.15rem 0.4rem',
          borderRadius: '9999px',
          zIndex: 10
        }}>
          ⚡ {deliveryMinutes} MINS
        </span>

        <img
          src={imageSrc || offlinePlaceholder}
          alt={title}
          onError={handleImageError}
          style={{
            width: '100%',
            height: '120px',
            objectFit: 'contain',
            borderRadius: '0.5rem',
            backgroundColor: '#1e293b'
          }}
        />
      </div>

      {/* Product Info */}
      <div style={{ flexGrow: 1, marginBottom: '0.75rem' }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: '600', margin: '0 0 0.25rem 0', color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {title}
        </h4>

        {/* Price Tag Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
          <span style={{ fontSize: '1rem', fontWeight: '700', color: '#f59e0b' }}>₹{price}</span>
          {mrp > price && (
            <span style={{ fontSize: '0.75rem', textDecoration: 'line-through', color: '#64748b' }}>₹{mrp}</span>
          )}
        </div>
      </div>

      {/* Action CTA Counter Button */}
      <div>
        {quantity === 0 ? (
          <button
            onClick={() => dispatch(addToCart(product))}
            style={{
              width: '100%',
              backgroundColor: '#f59e0b',
              color: '#1e293b',
              fontWeight: '700',
              padding: '0.5rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            + ADD
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1e293b', borderRadius: '0.5rem', padding: '0.25rem' }}>
            <button
              onClick={() => dispatch(removeFromCart(productId))}
              style={{ backgroundColor: 'transparent', border: 'none', color: '#f59e0b', fontSize: '1.2rem', fontWeight: '700', cursor: 'pointer', padding: '0 0.5rem' }}
            >
              −
            </button>
            <span style={{ fontWeight: '700', color: '#ffffff' }}>{quantity}</span>
            <button
              onClick={() => dispatch(addToCart(product))}
              style={{ backgroundColor: 'transparent', border: 'none', color: '#f59e0b', fontSize: '1.2rem', fontWeight: '700', cursor: 'pointer', padding: '0 0.5rem' }}
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;