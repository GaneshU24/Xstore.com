import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice.js';
import cartReducer from '../features/cart/cartSlice.js';
import productsReducer from '../features/products/productsSlice.js';
import shopsReducer from '../features/shops/shopsSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    products: productsReducer,
    shops: shopsReducer,
  },
  // Vite environment check
  devTools: import.meta.env.MODE !== 'production',
});

export default store;