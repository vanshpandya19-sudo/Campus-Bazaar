import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await api.get('/products', { params });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
  }
});

export const fetchProduct = createAsyncThunk('products/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/products/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Product not found');
  }
});

export const fetchTrending = createAsyncThunk('products/fetchTrending', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/products/trending');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchFeatured = createAsyncThunk('products/fetchFeatured', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/products/featured');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const createProduct = createAsyncThunk('products/create', async (formData, { rejectWithValue }) => {
  try {
    const res = await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create listing');
  }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/products/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    products: [],
    product: null,
    trending: [],
    featured: [],
    loading: false,
    detailLoading: false,
    error: null,
    pagination: null,
    filters: { search: '', category: '', condition: '', listingType: '', sort: '-createdAt' },
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { search: '', category: '', condition: '', listingType: '', sort: '-createdAt' }; },
    appendProducts: (state, action) => {
      state.products = [...state.products, ...action.payload.products];
      state.pagination = action.payload.pagination;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(fetchProduct.pending, (state) => { state.detailLoading = true; })
      .addCase(fetchProduct.fulfilled, (state, action) => { state.detailLoading = false; state.product = action.payload.product; })
      .addCase(fetchProduct.rejected, (state, action) => { state.detailLoading = false; state.error = action.payload; })
      
      .addCase(fetchTrending.fulfilled, (state, action) => { state.trending = action.payload.products; })
      .addCase(fetchFeatured.fulfilled, (state, action) => { state.featured = action.payload.products; })
      
      .addCase(createProduct.pending, (state) => { state.loading = true; })
      .addCase(createProduct.fulfilled, (state) => { state.loading = false; toast.success('Product listed successfully! 🎉'); })
      .addCase(createProduct.rejected, (state, action) => { state.loading = false; toast.error(action.payload); })
      
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p._id !== action.payload);
        toast.success('Product deleted.');
      });
  },
});

export const { setFilters, clearFilters, appendProducts } = productSlice.actions;
export default productSlice.reducer;
