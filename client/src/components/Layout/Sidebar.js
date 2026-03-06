import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Drawer, Box, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Typography, Avatar, Divider, Chip,
} from '@mui/material';
import {
  Dashboard, Inventory2, ShoppingCart, Warehouse, Assessment,
  Notifications, People, Category, LocalShipping,
} from '@mui/icons-material';

const Sidebar = ({ drawerWidth, mobileOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  const roleColors = {
    admin: 'error',
    manager: 'warning',
    staff: 'info',
    customer: 'success',
  };

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/app/dashboard', roles: ['admin', 'manager', 'staff', 'customer'] },
    { text: 'Products', icon: <Category />, path: '/app/products', roles: ['admin', 'manager', 'staff'] },
    { text: 'Orders', icon: <ShoppingCart />, path: '/app/orders', roles: ['admin', 'manager', 'staff', 'customer'] },
    { text: 'Warehouses', icon: <Warehouse />, path: '/app/warehouses', roles: ['admin', 'manager'] },
    { text: 'Inventory', icon: <Inventory2 />, path: '/app/inventory', roles: ['admin', 'manager', 'staff'] },
    { text: 'Reports', icon: <Assessment />, path: '/app/reports', roles: ['admin', 'manager'] },
    { text: 'Notifications', icon: <Notifications />, path: '/app/notifications', roles: ['admin', 'manager', 'staff', 'customer'], badge: unreadCount },
    { text: 'Users', icon: <People />, path: '/app/users', roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter((item) => item.roles.includes(user?.role));

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
          <LocalShipping />
        </Avatar>
        <Box>
          <Typography variant="h6" fontWeight="bold" color="primary">
            WMS
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Warehouse Management
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* User info */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
          {user?.name?.[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography variant="body2" fontWeight="medium" noWrap>
            {user?.name}
          </Typography>
          <Chip
            label={user?.role?.toUpperCase()}
            size="small"
            color={roleColors[user?.role] || 'default'}
            sx={{ height: 20, fontSize: '0.65rem' }}
          />
        </Box>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ flexGrow: 1, px: 1, py: 1 }}>
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); onClose(); }}
                sx={{
                  borderRadius: 2,
                  bgcolor: isActive ? 'primary.light' : 'transparent',
                  color: isActive ? 'white' : 'text.primary',
                  '&:hover': {
                    bgcolor: isActive ? 'primary.light' : 'action.hover',
                  },
                }}
              >
                <ListItemIcon sx={{ color: isActive ? 'white' : 'text.secondary', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9rem' }} />
                {item.badge > 0 && (
                  <Chip
                    label={item.badge}
                    size="small"
                    color="error"
                    sx={{ height: 22, minWidth: 22 }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          WMS v1.0.0 © 2026
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid', borderColor: 'divider' },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;
