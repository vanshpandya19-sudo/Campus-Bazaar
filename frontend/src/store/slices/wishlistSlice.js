import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/wishlist');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId, { rejectWithValue }) => {
  try {
    const res = await api.post(`/wishlist/${productId}`);
    return { productId, ...res.data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [], loading: false, wishlisted: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload.wishlist;
        state.wishlisted = action.payload.wishlist.map(w => w.product?._id);
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        if (action.payload.isWishlisted) {
          state.wishlisted.push(action.payload.productId);
          toast.success('Added to wishlist ❤️');
        } else {
          state.wishlisted = state.wishlisted.filter(id => id !== action.payload.productId);
          state.items = state.items.filter(i => i.product?._id !== action.payload.productId);
          toast.success('Removed from wishlist');
        }
      });
  },
});

export default wishlistSlice.reducer;
