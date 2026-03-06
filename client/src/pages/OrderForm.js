import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, TextField, Button,
  Grid, MenuItem, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Divider,
} from '@mui/material';
import { ArrowBack, Save, Add, Remove, Delete } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { createOrder } from '../store/slices/orderSlice';
import { fetchProducts } from '../store/slices/productSlice';

const OrderForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products } = useSelector((state) => state.products);

  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [priority, setPriority] = useState('medium');
  const [notes, setNotes] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    street: '', city: '', state: '', zipCode: '', country: '',
  });

  useEffect(() => {
    dispatch(fetchProducts({ limit: 200 }));
  }, [dispatch]);

  const addItem = () => {
    if (!selectedProduct) return;
    const product = products.find((p) => p._id === selectedProduct);
    if (!product) return;

    const existing = items.find((i) => i.product === selectedProduct);
    if (existing) {
      setItems(items.map((i) =>
        i.product === selectedProduct
          ? { ...i, quantity: i.quantity + quantity }
          : i
      ));
    } else {
      setItems([...items, {
        product: product._id,
        productName: product.name,
        sku: product.sku,
        quantity,
        unitPrice: product.price,
        maxStock: product.stockQuantity,
      }]);
    }
    setSelectedProduct('');
    setQuantity(1);
  };

  const removeItem = (productId) => {
    setItems(items.filter((i) => i.product !== productId));
  };

  const updateItemQuantity = (productId, newQty) => {
    if (newQty < 1) return;
    setItems(items.map((i) =>
      i.product === productId ? { ...i, quantity: newQty } : i
    ));
  };

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + tax + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Add at least one item');
      return;
    }

    const orderData = {
      items: items.map(({ product, quantity }) => ({ product, quantity })),
      shippingAddress,
      priority,
      notes,
    };

    const result = await dispatch(createOrder(orderData));
    if (createOrder.fulfilled.match(result)) {
      toast.success(`Order ${result.payload.orderNumber} created!`);
      navigate('/app/orders');
    } else {
      toast.error(result.payload || 'Failed to create order');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/app/orders')}>Back</Button>
        <Typography variant="h4" fontWeight="bold">Create Order</Typography>
      </Box>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Add Items */}
          <Grid item xs={12} md={8}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Order Items</Typography>
                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select fullWidth size="small" label="Select Product"
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                    >
                      {products?.filter((p) => p.stockQuantity > 0).map((p) => (
                        <MenuItem key={p._id} value={p._id}>
                          {p.name} ({p.sku}) — ${p.price} — Stock: {p.stockQuantity}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      type="number" fullWidth size="small" label="Qty"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Button variant="outlined" startIcon={<Add />} fullWidth onClick={addItem}
                      disabled={!selectedProduct}>
                      Add
                    </Button>
                  </Grid>
                </Grid>

                {items.length > 0 && (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Product</TableCell>
                          <TableCell>SKU</TableCell>
                          <TableCell align="right">Price</TableCell>
                          <TableCell align="center">Qty</TableCell>
                          <TableCell align="right">Total</TableCell>
                          <TableCell align="center" />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {items.map((item) => (
                          <TableRow key={item.product}>
                            <TableCell>{item.productName}</TableCell>
                            <TableCell><Typography variant="body2" fontFamily="monospace">{item.sku}</Typography></TableCell>
                            <TableCell align="right">${item.unitPrice.toFixed(2)}</TableCell>
                            <TableCell align="center">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                                <IconButton size="small" onClick={() => updateItemQuantity(item.product, item.quantity - 1)}>
                                  <Remove fontSize="small" />
                                </IconButton>
                                <Typography sx={{ minWidth: 30, textAlign: 'center' }}>{item.quantity}</Typography>
                                <IconButton size="small" onClick={() => updateItemQuantity(item.product, item.quantity + 1)}
                                  disabled={item.quantity >= item.maxStock}>
                                  <Add fontSize="small" />
                                </IconButton>
                              </Box>
                            </TableCell>
                            <TableCell align="right">${(item.unitPrice * item.quantity).toFixed(2)}</TableCell>
                            <TableCell align="center">
                              <IconButton size="small" color="error" onClick={() => removeItem(item.product)}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {items.length === 0 && (
                  <Typography color="text.secondary" textAlign="center" sx={{ py: 3 }}>
                    No items added yet
                  </Typography>
                )}
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Shipping Address</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField label="Street Address" fullWidth required value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField label="City" fullWidth required value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })} />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField label="State" fullWidth required value={shippingAddress.state}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })} />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField label="ZIP Code" fullWidth required value={shippingAddress.zipCode}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField label="Country" fullWidth value={shippingAddress.country}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Order Summary */}
          <Grid item xs={12} md={4}>
            <Card sx={{ position: 'sticky', top: 80 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Order Summary</Typography>

                <TextField select fullWidth label="Priority" margin="normal" value={priority}
                  onChange={(e) => setPriority(e.target.value)}>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                </TextField>

                <TextField label="Notes" fullWidth multiline rows={2} margin="normal" value={notes}
                  onChange={(e) => setNotes(e.target.value)} />

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Subtotal ({items.length} items)</Typography>
                  <Typography>${subtotal.toFixed(2)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Tax (8%)</Typography>
                  <Typography>${tax.toFixed(2)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Shipping</Typography>
                  <Typography>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6">Total</Typography>
                  <Typography variant="h6" fontWeight="bold">${total.toFixed(2)}</Typography>
                </Box>

                <Button type="submit" variant="contained" fullWidth size="large"
                  disabled={items.length === 0} startIcon={<Save />}>
                  Place Order
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default OrderForm;
