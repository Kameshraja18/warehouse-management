import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Button, Grid, Card, CardContent,
  AppBar, Toolbar, Avatar, Stack, Chip, Divider, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Warehouse, Inventory2, ShoppingCart, BarChart,
  Speed, Security, Notifications, CloudSync,
  ArrowForward, CheckCircle, People, TrendingUp,
} from '@mui/icons-material';

const features = [
  {
    icon: <Inventory2 sx={{ fontSize: 40 }} />,
    title: 'Real-Time Inventory',
    description: 'Track stock levels across all warehouses in real time with automatic low-stock alerts and live updates.',
  },
  {
    icon: <ShoppingCart sx={{ fontSize: 40 }} />,
    title: 'Order Processing',
    description: 'Full order lifecycle from placement to delivery, with status tracking and automated stock deductions.',
  },
  {
    icon: <Warehouse sx={{ fontSize: 40 }} />,
    title: 'Multi-Warehouse',
    description: 'Manage multiple warehouses with zone-based location tracking, capacity monitoring, and utilization metrics.',
  },
  {
    icon: <BarChart sx={{ fontSize: 40 }} />,
    title: 'Analytics & Reports',
    description: 'Comprehensive dashboards with revenue trends, category breakdowns, stock health, and KPI tracking.',
  },
  {
    icon: <Security sx={{ fontSize: 40 }} />,
    title: 'Role-Based Access',
    description: 'Four user roles — Admin, Manager, Staff, Customer — each with tailored permissions and views.',
  },
  {
    icon: <Notifications sx={{ fontSize: 40 }} />,
    title: 'Smart Notifications',
    description: 'Instant alerts for low stock, new orders, status changes, and system events delivered in real time.',
  },
];

const stats = [
  { value: '99.9%', label: 'Uptime' },
  { value: '<200ms', label: 'Response Time' },
  { value: '10K+', label: 'Products Supported' },
  { value: '24/7', label: 'Monitoring' },
];

const steps = [
  {
    number: '01',
    title: 'Set Up Warehouses',
    description: 'Configure your warehouse locations, zones, and capacity limits to match your physical layout.',
  },
  {
    number: '02',
    title: 'Add Products',
    description: 'Import or create products with SKUs, pricing, stock levels, and assign them to warehouse locations.',
  },
  {
    number: '03',
    title: 'Process Orders',
    description: 'Receive and fulfill orders with automated stock validation, picking workflows, and status tracking.',
  },
  {
    number: '04',
    title: 'Track & Optimize',
    description: 'Monitor real-time analytics, identify bottlenecks, and optimize operations with data-driven insights.',
  },
];

const Landing = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMd = useMediaQuery(theme.breakpoints.up('md'));

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Navbar */}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto' }}>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 1.5, width: 36, height: 36 }}>
            <Warehouse fontSize="small" />
          </Avatar>
          <Typography variant="h6" fontWeight="bold" color="primary" sx={{ flexGrow: 1 }}>
            WMS
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button color="inherit" sx={{ color: 'text.primary' }} onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button variant="contained" disableElevation onClick={() => navigate('/register')}>
              Get Started
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 40%, #0d47a1 100%)',
          color: '#fff',
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 14 },
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'radial-gradient(circle at 70% 20%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(255,255,255,0.05) 0%, transparent 40%)',
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                label="Built with the MERN Stack"
                size="small"
                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', mb: 2, fontWeight: 500, backdropFilter: 'blur(4px)' }}
              />
              <Typography
                variant="h2"
                fontWeight={700}
                sx={{ fontSize: { xs: '2.2rem', md: '3.2rem' }, lineHeight: 1.2, mb: 2 }}
              >
                Warehouse Management,{' '}
                <Box component="span" sx={{ color: '#90caf9' }}>Simplified.</Box>
              </Typography>
              <Typography
                variant="h6"
                sx={{ mb: 4, opacity: 0.85, fontWeight: 400, lineHeight: 1.6, maxWidth: 560 }}
              >
                End-to-end inventory tracking, order processing, and analytics — all in one platform.
                Real-time updates. Role-based control. Zero complexity.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained" size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/register')}
                  sx={{
                    bgcolor: '#fff', color: 'primary.dark', fontWeight: 600, px: 4, py: 1.5,
                    '&:hover': { bgcolor: '#e3f2fd', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' },
                  }}
                >
                  Start Free
                </Button>
                <Button
                  variant="outlined" size="large"
                  onClick={() => navigate('/login')}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.5)', color: '#fff', px: 4, py: 1.5,
                    '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  Sign In
                </Button>
              </Stack>
            </Grid>

            {/* Hero visual — abstract cards */}
            {isMd && (
              <Grid item xs={12} md={5}>
                <Box sx={{ position: 'relative' }}>
                  {/* Floating stat cards */}
                  {[
                    { top: 0, left: 20, icon: <TrendingUp />, label: 'Revenue', value: '+24%', color: '#4caf50' },
                    { top: 60, left: 160, icon: <Inventory2 />, label: 'Products', value: '2,847', color: '#1976d2' },
                    { top: 160, left: 40, icon: <ShoppingCart />, label: 'Orders', value: '156', color: '#9c27b0' },
                    { top: 220, left: 200, icon: <People />, label: 'Active Users', value: '38', color: '#ed6c02' },
                  ].map((card, i) => (
                    <Card
                      key={i}
                      sx={{
                        position: 'absolute', top: card.top, left: card.left,
                        minWidth: 170,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                        borderRadius: 3,
                        animation: `float${i} 3s ease-in-out infinite`,
                        animationDelay: `${i * 0.5}s`,
                        '@keyframes float0': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
                        '@keyframes float1': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
                        '@keyframes float2': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
                        '@keyframes float3': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-7px)' } },
                      }}
                    >
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: `${card.color}20`, color: card.color, width: 40, height: 40 }}>
                            {card.icon}
                          </Avatar>
                          <Box>
                            <Typography variant="caption" color="text.secondary">{card.label}</Typography>
                            <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>{card.value}</Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                  <Box sx={{ height: 340 }} /> {/* Spacer */}
                </Box>
              </Grid>
            )}
          </Grid>
        </Container>
      </Box>

      {/* Stats Bar */}
      <Box sx={{ bgcolor: '#fff', py: 4, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Grid container spacing={3} justifyContent="center">
            {stats.map((stat) => (
              <Grid item xs={6} sm={3} key={stat.label} textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="primary.main">{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={8}>
            <Chip label="Features" color="primary" variant="outlined" sx={{ mb: 2 }} />
            <Typography variant="h3" fontWeight={700} sx={{ mb: 1.5, fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
              Everything You Need to Manage Your Warehouse
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              From real-time inventory tracking to comprehensive analytics, our platform covers every aspect of warehouse operations.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {features.map((feature) => (
              <Grid item xs={12} sm={6} md={4} key={feature.title}>
                <Card
                  sx={{
                    height: '100%', p: 1, transition: 'all 0.3s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 40px rgba(0,0,0,0.12)' },
                  }}
                >
                  <CardContent>
                    <Box sx={{ color: 'primary.main', mb: 2 }}>{feature.icon}</Box>
                    <Typography variant="h6" fontWeight={600} gutterBottom>{feature.title}</Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* How It Works Section */}
      <Box sx={{ bgcolor: '#fff', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={8}>
            <Chip label="How It Works" color="primary" variant="outlined" sx={{ mb: 2 }} />
            <Typography variant="h3" fontWeight={700} sx={{ mb: 1.5, fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
              Up and Running in Minutes
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
              Get started quickly with a simple four-step process.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {steps.map((step, idx) => (
              <Grid item xs={12} sm={6} md={3} key={step.number}>
                <Box sx={{ textAlign: 'center', position: 'relative' }}>
                  <Typography
                    variant="h1" fontWeight={800}
                    sx={{ color: 'primary.main', opacity: 0.1, fontSize: '5rem', lineHeight: 1, mb: -2 }}
                  >
                    {step.number}
                  </Typography>
                  <Typography variant="h6" fontWeight={600} gutterBottom>{step.title}</Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                    {step.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Role Highlights */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={8}>
            <Chip label="User Roles" color="primary" variant="outlined" sx={{ mb: 2 }} />
            <Typography variant="h3" fontWeight={700} sx={{ mb: 1.5, fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
              Tailored for Every Team Member
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {[
              {
                role: 'Admin',
                color: '#d32f2f',
                perks: ['Full system control', 'User management', 'All warehouses access', 'Global analytics'],
              },
              {
                role: 'Manager',
                color: '#ed6c02',
                perks: ['Warehouse oversight', 'Product management', 'Order approval', 'Reports access'],
              },
              {
                role: 'Staff',
                color: '#1976d2',
                perks: ['Inventory updates', 'Order picking & packing', 'Stock adjustments', 'Low-stock alerts'],
              },
              {
                role: 'Customer',
                color: '#2e7d32',
                perks: ['Place orders', 'Track order status', 'View product catalog', 'Order history'],
              },
            ].map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item.role}>
                <Card sx={{ height: '100%', borderTop: `4px solid ${item.color}`, transition: 'all 0.3s', '&:hover': { boxShadow: 6 } }}>
                  <CardContent>
                    <Chip label={item.role} size="small" sx={{ bgcolor: item.color, color: '#fff', fontWeight: 600, mb: 2 }} />
                    <Box component="ul" sx={{ pl: 0, listStyle: 'none', m: 0 }}>
                      {item.perks.map((perk) => (
                        <Box component="li" key={perk} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <CheckCircle sx={{ fontSize: 18, color: item.color }} />
                          <Typography variant="body2">{perk}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
          color: '#fff',
          py: { xs: 8, md: 10 },
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={700} sx={{ mb: 2, fontSize: { xs: '1.8rem', md: '2.5rem' } }}>
            Ready to Streamline Your Warehouse?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.85, fontWeight: 400 }}>
            Join teams already using WMS to manage inventory smarter. Set up in minutes with our guided onboarding.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button
              variant="contained" size="large"
              endIcon={<ArrowForward />}
              onClick={() => navigate('/register')}
              sx={{
                bgcolor: '#fff', color: 'primary.dark', fontWeight: 600, px: 5, py: 1.5,
                '&:hover': { bgcolor: '#e3f2fd' },
              }}
            >
              Create Free Account
            </Button>
            <Button
              variant="outlined" size="large"
              onClick={() => navigate('/login')}
              sx={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff', px: 5, py: 1.5, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
            >
              Sign In
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#0d1b2a', color: 'rgba(255,255,255,0.7)', py: 5 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                  <Warehouse sx={{ fontSize: 18 }} />
                </Avatar>
                <Typography variant="h6" fontWeight="bold" color="#fff">WMS</Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.6 }}>
                Full-stack Warehouse Management System built with MongoDB, Express, React, and Node.js.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} textAlign={{ xs: 'left', md: 'center' }}>
              <Stack direction="row" spacing={3} justifyContent={{ xs: 'flex-start', md: 'center' }}>
                <Typography variant="body2" sx={{ cursor: 'pointer', '&:hover': { color: '#fff' } }}
                  onClick={() => navigate('/login')}>Sign In</Typography>
                <Typography variant="body2" sx={{ cursor: 'pointer', '&:hover': { color: '#fff' } }}
                  onClick={() => navigate('/register')}>Register</Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} md={4} textAlign={{ xs: 'left', md: 'right' }}>
              <Typography variant="body2" sx={{ opacity: 0.5 }}>
                © {new Date().getFullYear()} WMS. All rights reserved.
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default Landing;
