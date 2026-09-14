import { createSlice } from '@reduxjs/toolkit';
import { getProductImage } from '../../utils/product.js';

const loadCartFromStorage = () => {
  try {
    const saved = localStorage.getItem('xstore_cart');
    return saved ? JSON.parse(saved) : { cartItems: [], totalQuantity: 0, totalAmount: 0 };
  } catch (_) {
    return { cartItems: [], totalQuantity: 0, totalAmount: 0 };
  }
};

function recalcTotals(items) {
  const totalQuantity = items.reduce((sum, it) => sum + (it.quantity || 0), 0);
  const totalAmount = items.reduce((sum, it) => sum + (Number(it.price) || 0) * (it.quantity || 0), 0);
  return { totalQuantity, totalAmount };
}

const saveCartToStorage = (state) => {
  try {
    localStorage.setItem('xstore_cart', JSON.stringify(state));
  } catch (_) {}
};

const initialState = loadCartFromStorage();

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      if (!product || (!product.id && !product._id)) return;

      const id = product.id || product._id;
      const idx = state.cartItems.findIndex((x) => x.id === id);

      if (idx === -1) {
        state.cartItems.push({
          id,
          title: product.title || product.name || '',
          price: Number(product.price) || 0,
          image: getProductImage(product),
          quantity: 1,
          stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : null,
          seller: product.seller?._id || product.seller || null,
          shop: product.shop || null,
          mrp: Number(product.mrp) || Number(product.price) || 0,
          deliveryMinutes: product.deliveryMinutes ?? 19,
          weight: product.weight ?? undefined,
        });
      } else {
        const current = state.cartItems[idx].quantity || 0;
        const stock = state.cartItems[idx].stock;
        if (stock != null && current >= stock) return;
        state.cartItems[idx].quantity = current + 1;
      }

      const { totalQuantity, totalAmount } = recalcTotals(state.cartItems);
      state.totalQuantity = totalQuantity;
      state.totalAmount = totalAmount;
      saveCartToStorage(state);
    },

    removeFromCart(state, action) {
      const id = action.payload?.id || action.payload;
      if (!id) return;

      const idx = state.cartItems.findIndex((x) => x.id === id);
      if (idx === -1) return;

      const nextQty = (state.cartItems[idx].quantity || 0) - 1;
      if (nextQty <= 0) {
        state.cartItems.splice(idx, 1);
      } else {
        state.cartItems[idx].quantity = nextQty;
      }

      const { totalQuantity, totalAmount } = recalcTotals(state.cartItems);
      state.totalQuantity = totalQuantity;
      state.totalAmount = totalAmount;
      saveCartToStorage(state);
    },

    clearCart(state) {
      state.cartItems = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      saveCartToStorage(state);
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
