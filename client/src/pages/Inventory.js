import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, CardContent, Grid, TextField,
  MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, InputAdornment, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Search, Inventory2, Warning } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchProducts, updateStock } from '../store/slices/productSlice';
import { fetchWarehouses } from '../store/slices/warehouseSlice';

const statusChip = (status) => {
  const map = {
    in_stock: { label: 'In Stock', color: 'success' },
    low_stock: { label: 'Low Stock', color: 'warning' },
    out_of_stock: { label: 'Out of Stock', color: 'error' },
    overstocked: { label: 'Overstocked', color: 'info' },
  };
  const s = map[status] || { label: status, color: 'default' };
  return <Chip label={s.label} color={s.color} size="small" />;
};

const Inventory = () => {
  const dispatch = useDispatch();
  const { products, loading } = useSelector((state) => state.products);
  const { warehouses } = useSelector((state) => state.warehouses);
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [stockDialog, setStockDialog] = useState({ open: false, product: null });
  const [stockForm, setStockForm] = useState({ quantity: 0, operation: 'add' });

  useEffect(() => {
    dispatch(fetchWarehouses());
  }, [dispatch]);

  useEffect(() => {
    const params = { limit: 100 };
    if (warehouseFilter !== 'All') params.warehouse = warehouseFilter;
    if (search) params.search = search;
    dispatch(fetchProducts(params));
  }, [dispatch, warehouseFilter]);

  const handleSearch = () => {
    const params = { limit: 100, search };
    if (warehouseFilter !== 'All') params.warehouse = warehouseFilter;
    dispatch(fetchProducts(params));
  };

  const handleStockUpdate = async () => {
    const result = await dispatch(updateStock({
      id: stockDialog.product._id,
      quantity: Number(stockForm.quantity),
      operation: stockForm.operation,
    }));
    if (updateStock.fulfilled.match(result)) {
      toast.success(`Stock updated: ${result.payload.stockChange.from} → ${result.payload.stockChange.to}`);
      setStockDialog({ open: false, product: null });
    } else {
      toast.error(result.payload || 'Failed');
    }
  };

  const canUpdateStock = ['admin', 'manager', 'staff'].includes(user?.role);

  // Inventory summary
  const totalItems = products?.reduce((sum, p) => sum + (p.stockQuantity || 0), 0) || 0;
  const lowStockCount = products?.filter((p) => p.stockQuantity <= p.minimumStock && p.stockQuantity > 0).length || 0;
  const outOfStockCount = products?.filter((p) => p.stockQuantity === 0).length || 0;
  const totalValue = products?.reduce((sum, p) => sum + (p.price * p.stockQuantity || 0), 0) || 0;

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>Inventory Management</Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Total Items</Typography>
              <Typography variant="h4" fontWeight="bold">{totalItems.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Products</Typography>
              <Typography variant="h4" fontWeight="bold">{products?.length || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ bgcolor: lowStockCount > 0 ? 'warning.light' : undefined }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Low Stock</Typography>
              <Typography variant="h4" fontWeight="bold" color="warning.dark">{lowStockCount}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Total Value</Typography>
              <Typography variant="h4" fontWeight="bold">
                ${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                placeholder="Search inventory..." fullWidth size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                select fullWidth size="small" label="Warehouse"
                value={warehouseFilter}
                onChange={(e) => setWarehouseFilter(e.target.value)}
              >
                <MenuItem value="All">All Warehouses</MenuItem>
                {warehouses?.map((wh) => (
                  <MenuItem key={wh._id} value={wh._id}>{wh.name} ({wh.code})</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button variant="outlined" fullWidth onClick={handleSearch}>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Warehouse</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell align="right">Min</TableCell>
                  <TableCell align="right">Max</TableCell>
                  <TableCell>Status</TableCell>
                  {canUpdateStock && <TableCell align="center">Action</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {products?.map((p) => (
                  <TableRow key={p._id} hover
                    sx={{ bgcolor: p.stockQuantity === 0 ? 'error.light' : p.stockQuantity <= p.minimumStock ? 'warning.light' : undefined, opacity: p.stockQuantity === 0 ? 0.8 : 1 }}>
                    <TableCell><Typography fontFamily="monospace" variant="body2">{p.sku}</Typography></TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">{p.name}</Typography>
                    </TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell>{p.warehouseId?.name || '—'}</TableCell>
                    <TableCell>
                      {p.warehouseLocation
                        ? [p.warehouseLocation.zone, p.warehouseLocation.aisle, p.warehouseLocation.shelf, p.warehouseLocation.bin]
                            .filter(Boolean).join('-') || '—'
                        : '—'}
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                        <Typography fontWeight="bold">{p.stockQuantity}</Typography>
                        {p.stockQuantity <= p.minimumStock && p.stockQuantity > 0 && (
                          <Warning fontSize="small" color="warning" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">{p.minimumStock}</TableCell>
                    <TableCell align="right">{p.maximumStock}</TableCell>
                    <TableCell>{statusChip(p.stockStatus)}</TableCell>
                    {canUpdateStock && (
                      <TableCell align="center">
                        <Button size="small" variant="outlined" startIcon={<Inventory2 />}
                          onClick={() => {
                            setStockDialog({ open: true, product: p });
                            setStockForm({ quantity: 0, operation: 'add' });
                          }}>
                          Update
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
                {(!products || products.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={canUpdateStock ? 10 : 9} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No inventory items found</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Stock Update Dialog */}
      <Dialog open={stockDialog.open} onClose={() => setStockDialog({ open: false, product: null })} maxWidth="xs" fullWidth>
        <DialogTitle>Update Stock — {stockDialog.product?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Current: <strong>{stockDialog.product?.stockQuantity}</strong> | 
            Min: {stockDialog.product?.minimumStock} | Max: {stockDialog.product?.maximumStock}
          </Typography>
          <TextField select fullWidth label="Operation" margin="normal" value={stockForm.operation}
            onChange={(e) => setStockForm({ ...stockForm, operation: e.target.value })}>
            <MenuItem value="add">Add Stock (Receiving)</MenuItem>
            <MenuItem value="subtract">Remove Stock</MenuItem>
            <MenuItem value="set">Set Exact Quantity</MenuItem>
          </TextField>
          <TextField type="number" fullWidth label="Quantity" margin="normal" value={stockForm.quantity}
            onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
            inputProps={{ min: 0 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStockDialog({ open: false, product: null })}>Cancel</Button>
          <Button variant="contained" onClick={handleStockUpdate}>Update Stock</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Inventory;
