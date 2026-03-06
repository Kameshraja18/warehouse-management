import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Chip, MenuItem, Grid, CircularProgress,
  TablePagination, InputAdornment,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Add, Visibility, Search, Delete } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchOrders, fetchMyOrders, deleteOrder, updateOrderStatus } from '../store/slices/orderSlice';

const statusColors = {
  pending: 'warning', confirmed: 'info', processing: 'info',
  picking: 'secondary', packing: 'secondary', shipped: 'primary',
  delivered: 'success', cancelled: 'error', returned: 'default',
};

const priorityColors = { low: 'info', medium: 'warning', high: 'error', urgent: 'error' };

const allStatuses = ['All', 'pending', 'confirmed', 'processing', 'picking', 'packing', 'shipped', 'delivered', 'cancelled', 'returned'];

const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, pagination, loading } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [statusDialog, setStatusDialog] = useState({ open: false, order: null, newStatus: '' });

  const isCustomer = user?.role === 'customer';

  useEffect(() => {
    const params = { page: page + 1, limit: rowsPerPage };
    if (statusFilter !== 'All') params.status = statusFilter;
    if (search) params.search = search;
    if (isCustomer) {
      dispatch(fetchMyOrders(params));
    } else {
      dispatch(fetchOrders(params));
    }
  }, [dispatch, page, rowsPerPage, statusFilter, isCustomer]);

  const handleSearch = () => {
    setPage(0);
    const params = { page: 1, limit: rowsPerPage, search };
    if (statusFilter !== 'All') params.status = statusFilter;
    if (isCustomer) dispatch(fetchMyOrders(params));
    else dispatch(fetchOrders(params));
  };

  const handleDelete = async (id) => {
    const result = await dispatch(deleteOrder(id));
    if (deleteOrder.fulfilled.match(result)) {
      toast.success('Order deleted');
      setDeleteConfirm(null);
    } else {
      toast.error(result.payload || 'Failed to delete');
    }
  };

  const handleStatusUpdate = async () => {
    const result = await dispatch(updateOrderStatus({
      id: statusDialog.order._id,
      status: statusDialog.newStatus,
    }));
    if (updateOrderStatus.fulfilled.match(result)) {
      toast.success(`Status updated to ${statusDialog.newStatus}`);
      setStatusDialog({ open: false, order: null, newStatus: '' });
    } else {
      toast.error(result.payload || 'Status update failed');
    }
  };

  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['picking', 'cancelled'],
    picking: ['packing'],
    packing: ['shipped'],
    shipped: ['delivered'],
    delivered: ['returned'],
  };

  const canManageOrders = ['admin', 'manager', 'staff'].includes(user?.role);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">{isCustomer ? 'My Orders' : 'Orders'}</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/app/orders/new')}>
          New Order
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                placeholder="Search by order number..."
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
                select fullWidth size="small" label="Status"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              >
                {allStatuses.map((s) => <MenuItem key={s} value={s}>{s === 'All' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button variant="outlined" fullWidth onClick={handleSearch}>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order #</TableCell>
                    {!isCustomer && <TableCell>Customer</TableCell>}
                    <TableCell>Items</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders?.map((order) => (
                    <TableRow key={order._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium" fontFamily="monospace">
                          {order.orderNumber}
                        </Typography>
                      </TableCell>
                      {!isCustomer && <TableCell>{order.customerId?.name || '—'}</TableCell>}
                      <TableCell>{order.items?.length || 0} items</TableCell>
                      <TableCell align="right">${(order.grandTotal || order.totalAmount)?.toFixed(2)}</TableCell>
                      <TableCell>
                        <Chip label={order.priority || 'medium'} size="small"
                          color={priorityColors[order.priority] || 'default'} variant="outlined" />
                      </TableCell>
                      <TableCell>
                        {canManageOrders && validTransitions[order.status] ? (
                          <Chip
                            label={order.status}
                            size="small"
                            color={statusColors[order.status]}
                            onClick={() => setStatusDialog({
                              open: true,
                              order,
                              newStatus: validTransitions[order.status]?.[0] || '',
                            })}
                            sx={{ cursor: 'pointer' }}
                          />
                        ) : (
                          <Chip label={order.status} size="small" color={statusColors[order.status]} />
                        )}
                      </TableCell>
                      <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          <IconButton size="small" onClick={() => navigate(`/app/orders/${order._id}`)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                          {user?.role === 'admin' && ['pending', 'cancelled'].includes(order.status) && (
                            <IconButton size="small" color="error" onClick={() => setDeleteConfirm(order)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!orders || orders.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={isCustomer ? 7 : 8} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">No orders found</Typography>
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

      {/* Status Update Dialog */}
      <Dialog open={statusDialog.open} onClose={() => setStatusDialog({ open: false, order: null, newStatus: '' })}>
        <DialogTitle>Update Order Status</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Order: <strong>{statusDialog.order?.orderNumber}</strong>
            <br />Current Status: <strong>{statusDialog.order?.status}</strong>
          </Typography>
          <TextField
            select fullWidth label="New Status" margin="normal" value={statusDialog.newStatus}
            onChange={(e) => setStatusDialog((p) => ({ ...p, newStatus: e.target.value }))}
          >
            {(validTransitions[statusDialog.order?.status] || []).map((s) => (
              <MenuItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, order: null, newStatus: '' })}>Cancel</Button>
          <Button variant="contained" onClick={handleStatusUpdate} disabled={!statusDialog.newStatus}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle>Delete Order</DialogTitle>
        <DialogContent>
          <Typography>Delete order <strong>{deleteConfirm?.orderNumber}</strong>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={() => handleDelete(deleteConfirm._id)}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;
