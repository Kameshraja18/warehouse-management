import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Card, CardContent, Typography, Box, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, CircularProgress, LinearProgress,
} from '@mui/material';
import {
  Inventory2, ShoppingCart, Warning, TrendingUp,
  People, Warehouse, AttachMoney, LocalShipping,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { fetchDashboard } from '../store/slices/dashboardSlice';

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#d32f2f', '#9c27b0', '#00bcd4', '#ff9800', '#795548'];

const StatCard = ({ title, value, icon, color, subtitle, onClick }) => (
  <Card sx={{ cursor: onClick ? 'pointer' : 'default', '&:hover': onClick ? { boxShadow: 4 } : {} }} onClick={onClick}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
          <Typography variant="h4" fontWeight="bold">{value ?? '—'}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
        <Box sx={{ bgcolor: `${color}.light`, p: 1.5, borderRadius: 2, display: 'flex', opacity: 0.9 }}>
          {React.cloneElement(icon, { sx: { color: `${color}.main`, fontSize: 28 } })}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const statusColors = {
  pending: 'warning',
  confirmed: 'info',
  processing: 'info',
  picking: 'secondary',
  packing: 'secondary',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
  returned: 'default',
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats, loading } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading || !stats) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isStaff = user?.role === 'staff';
  const isCustomer = user?.role === 'customer';

  // Prepare chart data
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = stats.monthlyRevenue?.map((m) => ({
    month: monthNames[m._id.month - 1],
    revenue: Math.round(m.revenue),
    orders: m.orders,
  })) || [];

  const categoryData = stats.categoryDistribution?.map((c) => ({
    name: c._id,
    value: c.totalStock,
    revenue: Math.round(c.value),
  })) || [];

  const orderStatusData = stats.ordersByStatus?.map((s) => ({
    name: s._id,
    value: s.count,
  })) || [];

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        {isCustomer ? 'My Dashboard' : 'Dashboard'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Welcome back, {user?.name}! Here's your overview.
      </Typography>

      {/* Admin/Manager Stats */}
      {(isAdmin || isManager) && (
        <>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Products"
                value={stats.totalProducts}
                icon={<Inventory2 />}
                color="primary"
                onClick={() => navigate('/app/products')}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Orders"
                value={stats.totalOrders}
                icon={<ShoppingCart />}
                color="success"
                onClick={() => navigate('/app/orders')}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Low Stock Items"
                value={stats.lowStockProducts}
                icon={<Warning />}
                color="warning"
                subtitle={`${stats.outOfStockProducts || 0} out of stock`}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Revenue"
                value={`$${(stats.revenue?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
                icon={<AttachMoney />}
                color="info"
                subtitle={`Avg: $${Math.round(stats.revenue?.avgOrderValue || 0)}/order`}
              />
            </Grid>
            {isAdmin && (
              <>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Warehouses" value={stats.totalWarehouses} icon={<Warehouse />} color="secondary"
                    onClick={() => navigate('/app/warehouses')} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Total Users" value={stats.totalUsers} icon={<People />} color="primary"
                    onClick={() => navigate('/app/users')} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Weekly Orders" value={stats.weeklyOrderCount} icon={<LocalShipping />} color="success" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    title="Inventory Value"
                    value={`$${(stats.inventoryValue?.totalValue || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                    icon={<TrendingUp />}
                    color="warning"
                    subtitle={`${(stats.inventoryValue?.totalItems || 0).toLocaleString()} items`}
                  />
                </Grid>
              </>
            )}
          </Grid>

          {/* Charts */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Monthly Revenue</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                      <Bar dataKey="revenue" fill="#1976d2" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Order Status</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={orderStatusData}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={100}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {orderStatusData.map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Category Distribution & Warehouse Utilization */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Inventory by Category</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#2e7d32" radius={[0, 4, 4, 0]} name="Stock" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Warehouse Utilization</Typography>
                  {stats.warehouseUtilization?.map((wh) => {
                    const utilization = wh.capacity?.total > 0
                      ? Math.round((wh.currentStock / wh.capacity.total) * 100)
                      : 0;
                    return (
                      <Box key={wh._id} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2">{wh.name}</Typography>
                          <Typography variant="body2" fontWeight="bold">{utilization}%</Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(utilization, 100)}
                          color={utilization > 90 ? 'error' : utilization > 70 ? 'warning' : 'primary'}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                    );
                  })}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Recent Orders Table */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Orders</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order #</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentOrders?.map((order) => (
                      <TableRow
                        key={order._id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/app/orders/${order._id}`)}
                      >
                        <TableCell>{order.orderNumber}</TableCell>
                        <TableCell>{order.customerId?.name || '—'}</TableCell>
                        <TableCell>${(order.grandTotal || order.totalAmount)?.toFixed(2)}</TableCell>
                        <TableCell>
                          <Chip label={order.status} size="small" color={statusColors[order.status] || 'default'} />
                        </TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                    {(!stats.recentOrders || stats.recentOrders.length === 0) && (
                      <TableRow><TableCell colSpan={5} align="center">No recent orders</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}

      {/* Staff Dashboard */}
      {isStaff && (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Warehouse Products" value={stats.warehouseProducts} icon={<Inventory2 />} color="primary" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Low Stock" value={stats.lowStockProducts} icon={<Warning />} color="warning" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Pending Orders" value={stats.pendingOrders} icon={<ShoppingCart />} color="info" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Notifications" value={stats.unreadNotifications} icon={<Warning />} color="error" />
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recent Orders</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Order #</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stats.recentOrders?.map((order) => (
                        <TableRow key={order._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/app/orders/${order._id}`)}>
                          <TableCell>{order.orderNumber}</TableCell>
                          <TableCell>${order.totalAmount?.toFixed(2)}</TableCell>
                          <TableCell><Chip label={order.status} size="small" color={statusColors[order.status] || 'default'} /></TableCell>
                          <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Customer Dashboard */}
      {isCustomer && (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <StatCard title="My Orders" value={stats.myOrders} icon={<ShoppingCart />} color="primary" onClick={() => navigate('/app/orders')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard title="In Progress" value={stats.pendingOrders} icon={<LocalShipping />} color="warning" />
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatCard title="Delivered" value={stats.deliveredOrders} icon={<Inventory2 />} color="success" />
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recent Orders</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Order #</TableCell>
                        <TableCell>Total</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stats.recentOrders?.map((order) => (
                        <TableRow key={order._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/app/orders/${order._id}`)}>
                          <TableCell>{order.orderNumber}</TableCell>
                          <TableCell>${order.grandTotal?.toFixed(2)}</TableCell>
                          <TableCell><Chip label={order.status} size="small" color={statusColors[order.status] || 'default'} /></TableCell>
                          <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;
