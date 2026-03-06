import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, CardContent, Grid, CircularProgress,
  MenuItem, TextField,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend,
} from 'recharts';
import { fetchDashboard } from '../store/slices/dashboardSlice';
import { fetchProducts } from '../store/slices/productSlice';

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#d32f2f', '#9c27b0', '#00bcd4', '#ff9800', '#795548', '#607d8b', '#e91e63'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const Reports = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((state) => state.dashboard);
  const { products } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchProducts({ limit: 200 }));
  }, [dispatch]);

  if (loading || !stats) {
    return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  }

  // Monthly revenue data
  const monthlyData = stats.monthlyRevenue?.map((m) => ({
    month: monthNames[m._id.month - 1],
    revenue: Math.round(m.revenue),
    orders: m.orders,
    avgOrder: Math.round(m.revenue / m.orders),
  })) || [];

  // Category distribution
  const categoryData = stats.categoryDistribution?.map((c) => ({
    name: c._id,
    stock: c.totalStock,
    value: Math.round(c.value),
    products: c.count,
  })) || [];

  // Order status distribution
  const orderStatusData = stats.ordersByStatus?.map((s) => ({
    name: s._id.charAt(0).toUpperCase() + s._id.slice(1),
    value: s.count,
  })) || [];

  // Warehouse utilization
  const warehouseData = stats.warehouseUtilization?.map((wh) => ({
    name: wh.name,
    utilization: wh.capacity?.total > 0 ? Math.round((wh.currentStock / wh.capacity.total) * 100) : 0,
    used: wh.currentStock,
    total: wh.capacity?.total || 0,
  })) || [];

  // Stock analysis from products
  const stockAnalysis = {
    inStock: products?.filter((p) => p.stockQuantity > p.minimumStock).length || 0,
    lowStock: products?.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.minimumStock).length || 0,
    outOfStock: products?.filter((p) => p.stockQuantity === 0).length || 0,
  };

  const stockStatusData = [
    { name: 'In Stock', value: stockAnalysis.inStock },
    { name: 'Low Stock', value: stockAnalysis.lowStock },
    { name: 'Out of Stock', value: stockAnalysis.outOfStock },
  ];
  const stockColors = ['#2e7d32', '#ed6c02', '#d32f2f'];

  // Top products by value
  const topProducts = [...(products || [])]
    .sort((a, b) => (b.price * b.stockQuantity) - (a.price * a.stockQuantity))
    .slice(0, 10)
    .map((p) => ({
      name: p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name,
      value: Math.round(p.price * p.stockQuantity),
      stock: p.stockQuantity,
    }));

  // KPIs
  const totalRevenue = stats.revenue?.totalRevenue || 0;
  const totalOrders = stats.totalOrders || 0;
  const avgOrderValue = stats.revenue?.avgOrderValue || 0;
  const totalProducts = stats.totalProducts || 0;
  const inventoryValue = stats.inventoryValue?.totalValue || 0;

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>Reports & Analytics</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive overview of warehouse operations and performance metrics
      </Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          { title: 'Total Revenue', value: `$${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#1976d2' },
          { title: 'Total Orders', value: totalOrders.toLocaleString(), color: '#2e7d32' },
          { title: 'Avg Order Value', value: `$${avgOrderValue.toFixed(0)}`, color: '#ed6c02' },
          { title: 'Inventory Value', value: `$${inventoryValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#9c27b0' },
        ].map((kpi) => (
          <Grid item xs={6} md={3} key={kpi.title}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">{kpi.title}</Typography>
                <Typography variant="h4" fontWeight="bold" sx={{ color: kpi.color }}>{kpi.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Revenue Trend */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Revenue & Orders Trend</Typography>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip formatter={(value, name) => name === 'revenue' ? `$${value.toLocaleString()}` : value} />
                  <Legend />
                  <Area yAxisId="left" type="monotone" dataKey="revenue" fill="#1976d2" fillOpacity={0.2} stroke="#1976d2" name="Revenue ($)" />
                  <Area yAxisId="right" type="monotone" dataKey="orders" fill="#2e7d32" fillOpacity={0.2} stroke="#2e7d32" name="Orders" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Category & Order Status */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Inventory by Category</Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="stock" fill="#1976d2" name="Stock Qty" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="products" fill="#9c27b0" name="Products" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Order Status</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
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
        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Stock Health</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={stockStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}>
                    {stockStatusData.map((_, idx) => (
                      <Cell key={idx} fill={stockColors[idx]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Warehouse Utilization & Top Products */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Warehouse Utilization</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={warehouseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Bar dataKey="utilization" fill="#1976d2" radius={[0, 4, 4, 0]} name="Utilization" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Top Products by Inventory Value</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  <Bar dataKey="value" fill="#2e7d32" radius={[0, 4, 4, 0]} name="Value" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
