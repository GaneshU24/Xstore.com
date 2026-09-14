import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api.js';

function withGracefulResponse(data) {
  if (data && data.success === true) {
    return Array.isArray(data.items) ? data.items : [];
  }
  return [];
}

export const fetchPopularProducts = createAsyncThunk(
  'products/fetchPopularProducts',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/products/popular');
      return Array.isArray(res?.data?.items) ? res.data.items : [];
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[redux] fetchPopularProducts failed:', err?.response?.data || err?.message);
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to fetch popular products');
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

      return Array.isArray(res?.data?.items) ? res.data.items : [];
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[redux] fetchProductsByCategory failed:', err?.response?.data || err?.message);
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to fetch products by category');
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (query, { rejectWithValue }) => {
    try {
      const q = query == null ? '' : String(query);
      const res = await api.get(`/products/search?query=${encodeURIComponent(q)}`);
      return Array.isArray(res?.data?.items) ? res.data.items : [];
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[redux] searchProducts failed:', err?.response?.data || err?.message);
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Search failed');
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
      });
  },
});

export const { setProducts, setSelectedCategory, setLoading, setError, clearSearchResults } = productsSlice.actions;
export default productsSlice.reducer;

