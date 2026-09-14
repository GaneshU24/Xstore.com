import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api.js';
import { normalizeProducts, normalizeProduct } from '../../utils/product.js';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/products');
      return normalizeProducts(res?.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to fetch products');
    }
  }
);

export const fetchPopularProducts = createAsyncThunk(
  'products/fetchPopularProducts',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/products/popular');
      return normalizeProducts(res?.data);
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err?.message || 'Failed to fetch popular products'
      );
    }
  }
);

export const fetchProductsByCategory = createAsyncThunk(
  'products/fetchProductsByCategory',
  async ({ slug, page = 1 }, { rejectWithValue }) => {
    try {
      const safeSlug = slug == null ? '' : String(slug);
      const safePage = Math.max(1, Number(page) || 1);
      const limit = 30;

      const res = await api.get(
        `/products/category/${encodeURIComponent(safeSlug)}?page=${safePage}&limit=${limit}`
      );

      return normalizeProducts(res?.data);
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err?.message || 'Failed to fetch products by category'
      );
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (query, { rejectWithValue }) => {
    try {
      const q = query == null ? '' : String(query);
      const res = await api.get(`/products/search?query=${encodeURIComponent(q)}`);
      return normalizeProducts(res?.data);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Search failed');
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/products/${encodeURIComponent(String(id))}`);
      return normalizeProduct(res?.data?.product);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to fetch product');
    }
  }
);

const initialState = {
  items: [],
  searchResults: [],
  popularItems: [],
  selectedCategory: 'All',
  loading: false,
  error: '',
  selectedProduct: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = typeof action.payload === 'string' ? action.payload : 'All';
    },
    setLoading(state, action) {
      state.loading = Boolean(action.payload);
    },
    setError(state, action) {
      state.error = typeof action.payload === 'string' ? action.payload : '';
    },
    clearSearchResults(state) {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch products';
        state.items = [];
      })
      .addCase(fetchPopularProducts.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchPopularProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.popularItems = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchPopularProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch popular products';
        state.popularItems = [];
      });

    builder
      .addCase(fetchProductsByCategory.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProductsByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch products by category';
        state.items = [];
      });

    builder
      .addCase(searchProducts.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Search failed';
        state.searchResults = [];
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
        if (action.payload) {
          const id = String(action.payload._id || action.payload.id);
          const index = state.items.findIndex((item) => String(item._id || item.id) === id);
          if (index >= 0) state.items[index] = action.payload;
          else state.items.push(action.payload);
        }
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch product';
        state.selectedProduct = null;
      });
  },
});

export const {
  setProducts,
  setSelectedCategory,
  setLoading,
  setError,
  clearSearchResults,
} = productsSlice.actions;

export default productsSlice.reducer;

