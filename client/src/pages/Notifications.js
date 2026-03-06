import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, CardContent, List, ListItem, ListItemIcon,
  ListItemText, IconButton, Button, Chip, CircularProgress, Divider,
} from '@mui/material';
import {
  Notifications as NotifIcon, MarkEmailRead, Delete, Warning,
  ShoppingCart, Inventory2, Info, DoneAll,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  fetchNotifications, markAsRead, markAllAsRead, deleteNotification,
} from '../store/slices/notificationSlice';

const typeIcons = {
  low_stock: <Warning color="warning" />,
  out_of_stock: <Warning color="error" />,
  new_order: <ShoppingCart color="primary" />,
  order_status: <ShoppingCart color="info" />,
  stock_update: <Inventory2 color="success" />,
  system: <Info color="info" />,
  alert: <Warning color="error" />,
  announcement: <NotifIcon color="primary" />,
};

const priorityColors = { low: 'info', medium: 'warning', high: 'error', urgent: 'error' };

const Notifications = () => {
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkRead = async (id) => {
    const result = await dispatch(markAsRead(id));
    if (markAsRead.fulfilled.match(result)) {
      toast.success('Marked as read');
    }
  };

  const handleMarkAllRead = async () => {
    const result = await dispatch(markAllAsRead());
    if (markAllAsRead.fulfilled.match(result)) {
      toast.success('All notifications marked as read');
    }
  };

  const handleDelete = async (id) => {
    const result = await dispatch(deleteNotification(id));
    if (deleteNotification.fulfilled.match(result)) {
      toast.success('Notification deleted');
    }
  };

  const unreadCount = notifications?.filter((n) => !n.readStatus).length || 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </Typography>
        </Box>
        {unreadCount > 0 && (
          <Button variant="outlined" startIcon={<DoneAll />} onClick={handleMarkAllRead}>
            Mark All Read
          </Button>
        )}
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
      ) : (
        <Card>
          {notifications && notifications.length > 0 ? (
            <List disablePadding>
              {notifications.map((notif, idx) => (
                <React.Fragment key={notif._id}>
                  {idx > 0 && <Divider />}
                  <ListItem
                    sx={{
                      bgcolor: notif.readStatus ? 'transparent' : 'action.hover',
                      '&:hover': { bgcolor: 'action.selected' },
                    }}
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {!notif.readStatus && (
                          <IconButton size="small" onClick={() => handleMarkRead(notif._id)} title="Mark as read">
                            <MarkEmailRead fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton size="small" color="error" onClick={() => handleDelete(notif._id)} title="Delete">
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemIcon>
                      {typeIcons[notif.type] || <NotifIcon />}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" fontWeight={notif.readStatus ? 'normal' : 'bold'}>
                            {notif.title}
                          </Typography>
                          {notif.priority && notif.priority !== 'low' && (
                            <Chip label={notif.priority} size="small"
                              color={priorityColors[notif.priority] || 'default'} variant="outlined" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">{notif.message}</Typography>
                          <Typography variant="caption" color="text.disabled">
                            {format(new Date(notif.createdAt), 'MMM d, yyyy h:mm a')}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                </React.Fragment>
              ))}
            </List>
          ) : (
            <CardContent>
              <Box textAlign="center" py={4}>
                <NotifIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary">No notifications</Typography>
              </Box>
            </CardContent>
          )}
        </Card>
      )}
    </Box>
  );
};

export default Notifications;
