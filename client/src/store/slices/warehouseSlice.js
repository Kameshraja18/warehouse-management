import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchWarehouses = createAsyncThunk('warehouses/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/warehouse');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch warehouses');
  }
});

export const fetchWarehouse = createAsyncThunk('warehouses/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/warehouse/${id}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch warehouse');
  }
});

export const createWarehouse = createAsyncThunk('warehouses/create', async (whData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/warehouse', whData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to create warehouse');
  }
});

export const updateWarehouse = createAsyncThunk('warehouses/update', async ({ id, ...whData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/warehouse/${id}`, whData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to update warehouse');
  }
});

export const fetchWarehouseInventory = createAsyncThunk('warehouses/inventory', async ({ id, ...params }, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/warehouse/${id}/inventory`, { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch inventory');
  }
});

export const fetchWarehouseStats = createAsyncThunk('warehouses/stats', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/warehouse/${id}/stats`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error || 'Failed to fetch stats');
  }
});

const warehouseSlice = createSlice({
  name: 'warehouses',
  initialState: {
    warehouses: [],
    warehouse: null,
    inventory: [],
    stats: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearWarehouse: (state) => { state.warehouse = null; state.inventory = []; state.stats = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWarehouses.pending, (state) => { state.loading = true; })
      .addCase(fetchWarehouses.fulfilled, (state, action) => {
        state.loading = false;
        state.warehouses = action.payload.warehouses;
      })
      .addCase(fetchWarehouses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchWarehouse.fulfilled, (state, action) => {
        state.warehouse = action.payload.warehouse;
      })
      .addCase(createWarehouse.fulfilled, (state, action) => {
        state.warehouses.push(action.payload.warehouse);
      })
      .addCase(updateWarehouse.fulfilled, (state, action) => {
        const idx = state.warehouses.findIndex((w) => w._id === action.payload.warehouse._id);
        if (idx !== -1) state.warehouses[idx] = action.payload.warehouse;
      })
      .addCase(fetchWarehouseInventory.fulfilled, (state, action) => {
        state.inventory = action.payload.products;
      })
      .addCase(fetchWarehouseStats.fulfilled, (state, action) => {
        state.stats = action.payload.stats;
      });
  },
});

export const { clearWarehouse } = warehouseSlice.actions;
export default warehouseSlice.reducer;
