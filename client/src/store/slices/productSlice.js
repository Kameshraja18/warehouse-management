import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch products');
  }
});

export const fetchProduct = createAsyncThunk('products/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/products/${id}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch product');
  }
});

export const createProduct = createAsyncThunk('products/create', async (productData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/products', productData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to create product');
  }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, ...productData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/products/${id}`, productData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to update product');
  }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/products/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to delete product');
  }
});

export const updateStock = createAsyncThunk('products/updateStock', async ({ id, ...stockData }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/products/${id}/stock`, stockData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to update stock');
  }
});

export const fetchLowStock = createAsyncThunk('products/lowStock', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/low-stock');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch low stock');
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    products: [],
    product: null,
    lowStockProducts: [],
    pagination: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearProduct: (state) => { state.product = null; },
    clearError: (state) => { state.error = null; },
    updateProductRealtime: (state, action) => {
      const idx = state.products.findIndex((p) => p._id === action.payload._id);
      if (idx !== -1) state.products[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProduct.pending, (state) => { state.loading = true; })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload.product;
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload.product);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload.product._id);
        if (idx !== -1) state.products[idx] = action.payload.product;
        state.product = action.payload.product;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload.product._id);
        if (idx !== -1) state.products[idx] = action.payload.product;
      })
      .addCase(fetchLowStock.fulfilled, (state, action) => {
        state.lowStockProducts = action.payload.products;
      });
  },
});

export const { clearProduct, clearError, updateProductRealtime } = productSlice.actions;
export default productSlice.reducer;
