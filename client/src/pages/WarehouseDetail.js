import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, LinearProgress, Divider,
} from '@mui/material';
import { ArrowBack, Inventory2, Category, AttachMoney } from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { fetchWarehouse, fetchWarehouseInventory, fetchWarehouseStats, clearWarehouse } from '../store/slices/warehouseSlice';

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#d32f2f', '#9c27b0', '#00bcd4', '#ff9800', '#795548', '#607d8b', '#e91e63'];

const statusChip = (status) => {
  const map = {
    in_stock: { label: 'In Stock', color: 'success' },
    low_stock: { label: 'Low Stock', color: 'warning' },
    out_of_stock: { label: 'Out of Stock', color: 'error' },
  };
  const s = map[status] || { label: status, color: 'default' };
  return <Chip label={s.label} color={s.color} size="small" />;
};

const WarehouseDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { warehouse, inventory, stats, loading } = useSelector((state) => state.warehouses);

  useEffect(() => {
    dispatch(fetchWarehouse(id));
    dispatch(fetchWarehouseInventory(id));
    dispatch(fetchWarehouseStats(id));
    return () => { dispatch(clearWarehouse()); };
  }, [dispatch, id]);

  if (loading || !warehouse) {
    return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  }

  const utilization = warehouse.capacity?.total > 0
    ? Math.round((warehouse.currentStock / warehouse.capacity.total) * 100) : 0;

  const categoryData = inventory?.categoryStats?.map((c) => ({
    name: c._id, value: c.totalStock, count: c.count,
  })) || [];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/app/warehouses')}>Back</Button>
        <Typography variant="h4" fontWeight="bold">{warehouse.name}</Typography>
        <Chip label={warehouse.code} variant="outlined" sx={{ fontFamily: 'monospace' }} />
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Total Products</Typography>
              <Typography variant="h4" fontWeight="bold">{stats?.totalProducts || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Total Stock</Typography>
              <Typography variant="h4" fontWeight="bold">{stats?.totalStock?.toLocaleString() || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Low Stock Items</Typography>
              <Typography variant="h4" fontWeight="bold" color="warning.main">{stats?.lowStockCount || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Inventory Value</Typography>
              <Typography variant="h4" fontWeight="bold">
                ${(stats?.inventoryValue || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Utilization & Category Distribution */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Capacity Utilization</Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Used Capacity</Typography>
                  <Typography fontWeight="bold">{utilization}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate" value={Math.min(utilization, 100)}
                  color={utilization > 90 ? 'error' : utilization > 70 ? 'warning' : 'primary'}
                  sx={{ height: 12, borderRadius: 6 }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {warehouse.currentStock?.toLocaleString()} / {warehouse.capacity?.total?.toLocaleString()} units
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" gutterBottom>Location</Typography>
              <Typography variant="body2">{warehouse.location?.address}</Typography>
              <Typography variant="body2">
                {[warehouse.location?.city, warehouse.location?.state, warehouse.location?.country].filter(Boolean).join(', ')}
              </Typography>

              {warehouse.manager && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>Manager</Typography>
                  <Typography variant="body2">{warehouse.manager.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{warehouse.manager.email}</Typography>
                </>
              )}

              {warehouse.zones && warehouse.zones.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>Zones</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {warehouse.zones.map((zone, i) => (
                      <Chip key={i} label={`${zone.name} (${zone.type})`} variant="outlined" size="small" />
                    ))}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Stock by Category</Typography>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}>
                      {categoryData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Typography color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                  No data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Inventory Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Inventory</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory?.products?.map((p) => (
                  <TableRow key={p._id} hover sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/app/products/${p._id}/edit`)}>
                    <TableCell><Typography fontFamily="monospace" variant="body2">{p.sku}</Typography></TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell align="right">${p.price?.toFixed(2)}</TableCell>
                    <TableCell align="right">{p.stockQuantity}</TableCell>
                    <TableCell>
                      {p.warehouseLocation
                        ? [p.warehouseLocation.zone, p.warehouseLocation.aisle, p.warehouseLocation.shelf, p.warehouseLocation.bin]
                            .filter(Boolean).join('-')
                        : '—'}
                    </TableCell>
                    <TableCell>{statusChip(p.stockStatus)}</TableCell>
                  </TableRow>
                ))}
                {(!inventory?.products || inventory.products.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No products in this warehouse</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default WarehouseDetail;
