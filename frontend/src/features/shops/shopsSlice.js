import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api.js';

export const fetchMyShops = createAsyncThunk(
  'shops/fetchMyShops',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/shops/my-list');
      return Array.isArray(res?.data?.shops) ? res.data.shops : [];
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to fetch shops');
    }
  }
);

export const followShop = createAsyncThunk(
  'shops/followShop',
  async (shopId, { rejectWithValue }) => {
    try {
      await api.post(`/shops/follow/${shopId}`, null);
      return shopId;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to follow shop');
    }
  }
);

export const unfollowShop = createAsyncThunk(
  'shops/unfollowShop',
  async (shopId, { rejectWithValue }) => {
    try {
      await api.delete(`/shops/unfollow/${shopId}`);
      return shopId;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err?.message || 'Failed to unfollow shop');
    }
  }
);

const initialState = {
  shops: [],
  loading: false,
  error: '',
};

const shopsSlice = createSlice({
  name: 'shops',
  initialState,
  reducers: {
    clearShops(state) {
      state.shops = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyShops.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchMyShops.fulfilled, (state, action) => {
        state.loading = false;
        state.shops = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchMyShops.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch shops';
        state.shops = [];
      });

    builder
      .addCase(unfollowShop.fulfilled, (state, action) => {
        const shopId = action.payload;
        state.shops = state.shops.filter((s) => String(s?._id || s?.id) !== String(shopId));
      });
  },
});

export const { clearShops } = shopsSlice.actions;
export default shopsSlice.reducer;

