import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchOrders = createAsyncThunk('orders/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch orders');
  }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMine', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders/my-orders', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch orders');
  }
});

export const fetchOrder = createAsyncThunk('orders/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch order');
  }
});

export const createOrder = createAsyncThunk('orders/create', async (orderData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/orders', orderData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to create order');
  }
});

export const updateOrderStatus = createAsyncThunk('orders/updateStatus', async ({ id, ...statusData }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${id}/status`, statusData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to update status');
  }
});

export const deleteOrder = createAsyncThunk('orders/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/orders/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to delete order');
  }
});

export const fetchOrderStats = createAsyncThunk('orders/stats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders/stats');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch stats');
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    order: null,
    stats: null,
    pagination: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearOrder: (state) => { state.order = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchOrder.pending, (state) => { state.loading = true; })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload.order;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload.order);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload.order._id);
        if (idx !== -1) state.orders[idx] = action.payload.order;
        if (state.order?._id === action.payload.order._id) state.order = action.payload.order;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter((o) => o._id !== action.payload);
      })
      .addCase(fetchOrderStats.fulfilled, (state, action) => {
        state.stats = action.payload.stats;
      });
  },
});

export const { clearOrder, clearError } = orderSlice.actions;
export default orderSlice.reducer;
