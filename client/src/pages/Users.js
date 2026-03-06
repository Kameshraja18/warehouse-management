import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, CircularProgress, TextField, MenuItem,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
} from '@mui/material';
import { Edit, Delete, PersonOff, PersonOutline } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchUsers, updateUserRole, deleteUser } from '../store/slices/authSlice';

const roleColors = {
  admin: 'error', manager: 'warning', staff: 'primary', customer: 'default',
};

const Users = () => {
  const dispatch = useDispatch();
  const { users, usersPagination, loading, user: currentUser } = useSelector((state) => state.auth);

  const [roleDialog, setRoleDialog] = useState({ open: false, user: null, role: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchRole, setSearchRole] = useState('All');

  useEffect(() => {
    const params = {};
    if (searchRole !== 'All') params.role = searchRole;
    dispatch(fetchUsers(params));
  }, [dispatch, searchRole]);

  const handleRoleUpdate = async () => {
    const result = await dispatch(updateUserRole({
      id: roleDialog.user._id,
      role: roleDialog.role,
    }));
    if (updateUserRole.fulfilled.match(result)) {
      toast.success(`Role updated to ${roleDialog.role}`);
      setRoleDialog({ open: false, user: null, role: '' });
    } else {
      toast.error(result.payload || 'Failed to update role');
    }
  };

  const handleDelete = async (id) => {
    const result = await dispatch(deleteUser(id));
    if (deleteUser.fulfilled.match(result)) {
      toast.success('User deleted');
      setDeleteConfirm(null);
    } else {
      toast.error(result.payload || 'Failed to delete user');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">User Management</Typography>
        <TextField
          select size="small" label="Filter by Role" value={searchRole}
          onChange={(e) => setSearchRole(e.target.value)} sx={{ minWidth: 150 }}
        >
          <MenuItem value="All">All Roles</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
          <MenuItem value="manager">Manager</MenuItem>
          <MenuItem value="staff">Staff</MenuItem>
          <MenuItem value="customer">Customer</MenuItem>
        </TextField>
      </Box>

      <Card>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last Login</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users?.map((u) => (
                  <TableRow key={u._id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">{u.name}</Typography>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Chip label={u.role} size="small" color={roleColors[u.role] || 'default'} />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={u.isActive ? 'Active' : 'Inactive'}
                        size="small" variant="outlined"
                        color={u.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <IconButton size="small" title="Change Role"
                          onClick={() => setRoleDialog({ open: true, user: u, role: u.role })}
                          disabled={u._id === currentUser?._id}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" title="Delete"
                          onClick={() => setDeleteConfirm(u)}
                          disabled={u._id === currentUser?._id}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
                {(!users || users.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No users found</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Role Update Dialog */}
      <Dialog open={roleDialog.open} onClose={() => setRoleDialog({ open: false, user: null, role: '' })}>
        <DialogTitle>Change User Role</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            User: <strong>{roleDialog.user?.name}</strong> ({roleDialog.user?.email})
          </Typography>
          <TextField select fullWidth label="New Role" margin="normal" value={roleDialog.role}
            onChange={(e) => setRoleDialog((p) => ({ ...p, role: e.target.value }))}>
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="manager">Manager</MenuItem>
            <MenuItem value="staff">Staff</MenuItem>
            <MenuItem value="customer">Customer</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRoleDialog({ open: false, user: null, role: '' })}>Cancel</Button>
          <Button variant="contained" onClick={handleRoleUpdate}>Update Role</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Delete user <strong>{deleteConfirm?.name}</strong> ({deleteConfirm?.email})? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={() => handleDelete(deleteConfirm._id)}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
