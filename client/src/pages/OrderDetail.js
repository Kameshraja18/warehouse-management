import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Button, Grid, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Divider, CircularProgress, Stepper, Step, StepLabel, Paper,
} from '@mui/material';
import { ArrowBack, LocalShipping, Receipt } from '@mui/icons-material';
import { fetchOrder, clearOrder } from '../store/slices/orderSlice';

const statusColors = {
  pending: 'warning', confirmed: 'info', processing: 'info',
  picking: 'secondary', packing: 'secondary', shipped: 'primary',
  delivered: 'success', cancelled: 'error', returned: 'default',
};

const allSteps = ['pending', 'confirmed', 'processing', 'picking', 'packing', 'shipped', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { order, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrder(id));
    return () => { dispatch(clearOrder()); };
  }, [dispatch, id]);

  if (loading || !order) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const isReturned = order.status === 'returned';
  const activeStep = allSteps.indexOf(order.status);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/app/orders')}>Back</Button>
        <Typography variant="h4" fontWeight="bold">
          Order {order.orderNumber}
        </Typography>
        <Chip label={order.status} color={statusColors[order.status]} size="medium" />
        {order.priority && (
          <Chip label={order.priority} variant="outlined" size="small" />
        )}
      </Box>

      {/* Status Stepper */}
      {!isCancelled && !isReturned && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} alternativeLabel>
              {allSteps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label.charAt(0).toUpperCase() + label.slice(1)}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      )}

      {(isCancelled || isReturned) && (
        <Card sx={{ mb: 3, bgcolor: isCancelled ? 'error.light' : 'warning.light' }}>
          <CardContent>
            <Typography variant="h6" color={isCancelled ? 'error.dark' : 'warning.dark'}>
              This order has been {order.status}.
            </Typography>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={3}>
        {/* Order Items */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Receipt sx={{ verticalAlign: 'middle', mr: 1 }} />
                Order Items
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>SKU</TableCell>
                      <TableCell align="right">Unit Price</TableCell>
                      <TableCell align="center">Qty</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items?.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{item.productName || item.product?.name || '—'}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">{item.sku}</Typography>
                        </TableCell>
                        <TableCell align="right">${item.unitPrice?.toFixed(2)}</TableCell>
                        <TableCell align="center">{item.quantity}</TableCell>
                        <TableCell align="right">${item.totalPrice?.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Status History */}
          {order.statusHistory && order.statusHistory.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Status History</Typography>
                {order.statusHistory.map((entry, idx) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 2, mb: 1.5, alignItems: 'center' }}>
                    <Chip label={entry.status} size="small" color={statusColors[entry.status]} sx={{ minWidth: 90 }} />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(entry.timestamp).toLocaleString()}
                    </Typography>
                    {entry.note && (
                      <Typography variant="body2" color="text.secondary">— {entry.note}</Typography>
                    )}
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Order Summary Sidebar */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Summary</Typography>
              <Box sx={{ '& > div': { display: 'flex', justifyContent: 'space-between', mb: 1 } }}>
                <div>
                  <Typography variant="body2">Subtotal</Typography>
                  <Typography variant="body2">${order.totalAmount?.toFixed(2)}</Typography>
                </div>
                <div>
                  <Typography variant="body2">Tax</Typography>
                  <Typography variant="body2">${order.tax?.toFixed(2)}</Typography>
                </div>
                <div>
                  <Typography variant="body2">Shipping</Typography>
                  <Typography variant="body2">
                    {order.shippingCost === 0 ? 'Free' : `$${order.shippingCost?.toFixed(2)}`}
                  </Typography>
                </div>
                <Divider sx={{ my: 1 }} />
                <div>
                  <Typography variant="subtitle1" fontWeight="bold">Grand Total</Typography>
                  <Typography variant="subtitle1" fontWeight="bold">${order.grandTotal?.toFixed(2)}</Typography>
                </div>
              </Box>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <LocalShipping sx={{ verticalAlign: 'middle', mr: 1 }} />
                Shipping
              </Typography>
              {order.shippingAddress ? (
                <>
                  <Typography variant="body2">{order.shippingAddress.street}</Typography>
                  <Typography variant="body2">
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                  </Typography>
                  <Typography variant="body2">{order.shippingAddress.country}</Typography>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">No address provided</Typography>
              )}
              {order.trackingNumber && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">Tracking Number</Typography>
                  <Typography variant="body2" fontWeight="bold" fontFamily="monospace">
                    {order.trackingNumber}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Customer</Typography>
              <Typography variant="body2">{order.customerId?.name || '—'}</Typography>
              <Typography variant="body2" color="text.secondary">{order.customerId?.email}</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="body2" color="text.secondary">
                Ordered: {new Date(order.createdAt).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Updated: {new Date(order.updatedAt).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OrderDetail;
