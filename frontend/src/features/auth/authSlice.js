import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import api from '../../utils/api.js';

const initialState = {
  user: null,
  role: 'customer',
  currentLocation: {
    address: 'Pune 411016',
    coordinates: [73.8567, 18.5204], // [lng, lat]
  },
  sidebarOpen: false,
  loading: false,
  error: '',
};

export const loginUserAsync = createAsyncThunk(
  'auth/loginUserAsync',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Login failed');
    }
  }
);

export const registerUserAsync = createAsyncThunk(
  'auth/registerUserAsync',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register', payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Registration failed');
    }
  }
);

export const fetchCurrentUserAsync = createAsyncThunk(
  'auth/fetchCurrentUserAsync',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Session restore failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      const user = action.payload ?? null;
      state.user = user;
      state.role = user?.role || state.role;
    },
  logout(state) {
  try {
    window.localStorage.removeItem('token');
  } catch (_) {
    // ignore
  }
  state.user = null;
  state.role = 'customer';
  state.sidebarOpen = false;
  state.loading = false;
  state.error = '';
},
    setHyperlocalLocation(state, action) {
      const payload = action.payload;
      if (!payload) return;
      const { address, coordinates } = payload;
      if (typeof address === 'string') state.currentLocation.address = address;
      if (Array.isArray(coordinates) && coordinates.length === 2) {
        state.currentLocation.coordinates = coordinates;
      }
    },
    toggleSidebar(state, action) {
      // If payload is explicitly provided as boolean, respect it.
      if (typeof action?.payload === 'boolean') {
        state.sidebarOpen = action.payload;
        return;
      }
      state.sidebarOpen = !state.sidebarOpen;
    },

  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAsync.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(loginUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.error = '';

        const { token, user } = action.payload || {};
        if (token) {
          try {
            window.localStorage.setItem('token', token);
          } catch (_) {
            // ignore
          }
        }

        state.user = user || null;
        state.role = user?.role || 'customer';
      })
      .addCase(loginUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.user = null;
        state.role = 'customer';
      })
      .addCase(registerUserAsync.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(registerUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.error = '';

        const { token, user } = action.payload || {};
        if (token) {
          try {
            window.localStorage.setItem('token', token);
          } catch (_) {
            // ignore
          }
        }

        state.user = user || null;
        state.role = user?.role || 'customer';
      })
      .addCase(registerUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
        state.user = null;
        state.role = 'customer';
      })
      .addCase(fetchCurrentUserAsync.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchCurrentUserAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.error = '';

        const { user } = action.payload || {};
        state.user = user || null;
        state.role = user?.role || 'customer';
      })
      .addCase(fetchCurrentUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Session restore failed';
        state.user = null;
        state.role = 'customer';
      });
  },
});

export const { setUser, logout, setHyperlocalLocation, toggleSidebar } = authSlice.actions;
export default authSlice.reducer;


