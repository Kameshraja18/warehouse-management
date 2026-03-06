import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Button, LinearProgress,
  Chip, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Tooltip,
} from '@mui/material';
import { Add, Visibility, Edit, Warehouse as WarehouseIcon, LocationOn } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchWarehouses, createWarehouse, updateWarehouse } from '../store/slices/warehouseSlice';

const Warehouses = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { warehouses, loading } = useSelector((state) => state.warehouses);
  const { user } = useSelector((state) => state.auth);

  const [formDialog, setFormDialog] = useState({ open: false, warehouse: null });
  const [form, setForm] = useState({
    name: '', location: { address: '', city: '', state: '', country: '' },
    capacity: { total: '' },
  });

  useEffect(() => {
    dispatch(fetchWarehouses());
  }, [dispatch]);

  const openCreateDialog = () => {
    setForm({
      name: '', location: { address: '', city: '', state: '', country: '' },
      capacity: { total: '' },
    });
    setFormDialog({ open: true, warehouse: null });
  };

  const openEditDialog = (wh) => {
    setForm({
      name: wh.name,
      location: wh.location || { address: '', city: '', state: '', country: '' },
      capacity: { total: wh.capacity?.total?.toString() || '' },
    });
    setFormDialog({ open: true, warehouse: wh });
  };

  const handleSubmit = async () => {
    const data = {
      ...form,
      capacity: { total: Number(form.capacity.total) },
    };

    let result;
    if (formDialog.warehouse) {
      result = await dispatch(updateWarehouse({ id: formDialog.warehouse._id, ...data }));
      if (updateWarehouse.fulfilled.match(result)) {
        toast.success('Warehouse updated');
        setFormDialog({ open: false, warehouse: null });
      }
    } else {
      result = await dispatch(createWarehouse(data));
      if (createWarehouse.fulfilled.match(result)) {
        toast.success('Warehouse created');
        setFormDialog({ open: false, warehouse: null });
      }
    }
    if (result?.meta?.rejectedWithValue) toast.error(result.payload || 'Failed');
  };

  const canManage = ['admin', 'manager'].includes(user?.role);

  if (loading) {
    return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Warehouses</Typography>
        {canManage && (
          <Button variant="contained" startIcon={<Add />} onClick={openCreateDialog}>
            Add Warehouse
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {warehouses?.map((wh) => {
          const utilization = wh.capacity?.total > 0
            ? Math.round((wh.currentStock / wh.capacity.total) * 100)
            : 0;
          return (
            <Grid item xs={12} sm={6} md={4} key={wh._id}>
              <Card sx={{ height: '100%', '&:hover': { boxShadow: 4 } }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">{wh.name}</Typography>
                      <Chip label={wh.code} size="small" variant="outlined" sx={{ mt: 0.5, fontFamily: 'monospace' }} />
                    </Box>
                    <WarehouseIcon sx={{ fontSize: 40, color: 'primary.light', opacity: 0.6 }} />
                  </Box>

                  {wh.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 0.5 }}>
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {[wh.location.city, wh.location.state].filter(Boolean).join(', ')}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">Capacity Usage</Typography>
                      <Typography variant="body2" fontWeight="bold">{utilization}%</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(utilization, 100)}
                      color={utilization > 90 ? 'error' : utilization > 70 ? 'warning' : 'primary'}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {wh.currentStock?.toLocaleString()} / {wh.capacity?.total?.toLocaleString()} units
                    </Typography>
                  </Box>

                  {wh.manager && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Manager: {wh.manager.name || '—'}
                    </Typography>
                  )}

                  {wh.zones && wh.zones.length > 0 && (
                    <Box sx={{ mb: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {wh.zones.map((zone, i) => (
                        <Chip key={i} label={zone.name} size="small" variant="outlined" />
                      ))}
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button size="small" variant="outlined" startIcon={<Visibility />}
                      onClick={() => navigate(`/app/warehouses/${wh._id}`)}>
                      View
                    </Button>
                    {canManage && (
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEditDialog(wh)}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
        {(!warehouses || warehouses.length === 0) && (
          <Grid item xs={12}>
            <Typography color="text.secondary" textAlign="center" sx={{ py: 4 }}>
              No warehouses found
            </Typography>
          </Grid>
        )}
      </Grid>

      {/* Create/Edit Dialog */}
      <Dialog open={formDialog.open} onClose={() => setFormDialog({ open: false, warehouse: null })} maxWidth="sm" fullWidth>
        <DialogTitle>{formDialog.warehouse ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
        <DialogContent>
          <TextField label="Name" fullWidth margin="normal" required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Address" fullWidth margin="normal" value={form.location.address}
            onChange={(e) => setForm({ ...form, location: { ...form.location, address: e.target.value } })} />
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={6}>
              <TextField label="City" fullWidth value={form.location.city}
                onChange={(e) => setForm({ ...form, location: { ...form.location, city: e.target.value } })} />
            </Grid>
            <Grid item xs={3}>
              <TextField label="State" fullWidth value={form.location.state}
                onChange={(e) => setForm({ ...form, location: { ...form.location, state: e.target.value } })} />
            </Grid>
            <Grid item xs={3}>
              <TextField label="Country" fullWidth value={form.location.country}
                onChange={(e) => setForm({ ...form, location: { ...form.location, country: e.target.value } })} />
            </Grid>
          </Grid>
          <TextField label="Total Capacity (units)" type="number" fullWidth margin="normal" required
            value={form.capacity.total}
            onChange={(e) => setForm({ ...form, capacity: { total: e.target.value } })}
            inputProps={{ min: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormDialog({ open: false, warehouse: null })}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{formDialog.warehouse ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Warehouses;
