import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Chip, MenuItem, InputAdornment, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, CircularProgress,
  TablePagination,
} from '@mui/material';
import {
  Add, Edit, Delete, Search, Inventory2,
  Warning, ArrowUpward, ArrowDownward,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchProducts, deleteProduct, updateStock } from '../store/slices/productSlice';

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

const categories = [
  'All', 'Electronics', 'Clothing', 'Food & Beverage', 'Furniture',
  'Raw Materials', 'Automotive', 'Pharmaceuticals', 'Office Supplies',
  'Tools & Hardware', 'Other',
];

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, pagination, loading } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [stockDialog, setStockDialog] = useState({ open: false, product: null });
  const [stockForm, setStockForm] = useState({ quantity: 0, operation: 'add' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    const params = { page: page + 1, limit: rowsPerPage };
    if (search) params.search = search;
    if (category !== 'All') params.category = category;
    dispatch(fetchProducts(params));
  }, [dispatch, page, rowsPerPage, category]);

  const handleSearch = () => {
    setPage(0);
    const params = { page: 1, limit: rowsPerPage, search };
    if (category !== 'All') params.category = category;
    dispatch(fetchProducts(params));
  };

  const handleDelete = async (id) => {
    const result = await dispatch(deleteProduct(id));
    if (deleteProduct.fulfilled.match(result)) {
      toast.success('Product deleted');
      setDeleteConfirm(null);
    } else {
      toast.error(result.payload || 'Failed to delete');
    }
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
      toast.error(result.payload || 'Failed to update stock');
    }
  };

  const canEdit = ['admin', 'manager', 'staff'].includes(user?.role);
  const canDelete = ['admin', 'manager'].includes(user?.role);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Products</Typography>
        {canEdit && (
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/app/products/new')}>
            Add Product
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                placeholder="Search by name, SKU..."
                fullWidth size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                select fullWidth size="small" label="Category"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(0); }}
              >
                {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button variant="outlined" fullWidth onClick={handleSearch}>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>SKU</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Price</TableCell>
                    <TableCell align="right">Stock</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Warehouse</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products?.map((product) => (
                    <TableRow key={product._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium" fontFamily="monospace">
                          {product.sku}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">{product.name}</Typography>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell align="right">${product.price?.toFixed(2)}</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                          {product.stockQuantity}
                          {product.stockQuantity <= product.minimumStock && product.stockQuantity > 0 && (
                            <Warning fontSize="small" color="warning" />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{statusChip(product.stockStatus)}</TableCell>
                      <TableCell>{product.warehouseId?.name || '—'}</TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          {canEdit && (
                            <>
                              <Tooltip title="Update Stock">
                                <IconButton size="small" color="primary"
                                  onClick={() => {
                                    setStockDialog({ open: true, product });
                                    setStockForm({ quantity: 0, operation: 'add' });
                                  }}>
                                  <Inventory2 fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton size="small" onClick={() => navigate(`/app/products/${product._id}/edit`)}>
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                          {canDelete && (
                            <Tooltip title="Delete">
                              <IconButton size="small" color="error" onClick={() => setDeleteConfirm(product)}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!products || products.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">No products found</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={pagination?.total || 0}
              page={page}
              onPageChange={(_, p) => setPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
              rowsPerPageOptions={[10, 20, 50]}
            />
          </>
        )}
      </Card>

      {/* Stock Update Dialog */}
      <Dialog open={stockDialog.open} onClose={() => setStockDialog({ open: false, product: null })} maxWidth="xs" fullWidth>
        <DialogTitle>Update Stock - {stockDialog.product?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Current Stock: <strong>{stockDialog.product?.stockQuantity}</strong> 
            (Min: {stockDialog.product?.minimumStock})
          </Typography>
          <TextField
            select fullWidth label="Operation" margin="normal" value={stockForm.operation}
            onChange={(e) => setStockForm({ ...stockForm, operation: e.target.value })}
          >
            <MenuItem value="add">Add Stock</MenuItem>
            <MenuItem value="subtract">Remove Stock</MenuItem>
            <MenuItem value="set">Set Stock</MenuItem>
          </TextField>
          <TextField
            type="number" fullWidth label="Quantity" margin="normal"
            value={stockForm.quantity}
            onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
            inputProps={{ min: 0 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStockDialog({ open: false, product: null })}>Cancel</Button>
          <Button variant="contained" onClick={handleStockUpdate}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle>Delete Product</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete "{deleteConfirm?.name}"?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={() => handleDelete(deleteConfirm._id)}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;
