import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Container, Paper, TextField, Button, Typography,
  Link, Alert, InputAdornment, IconButton, Avatar,
  MenuItem,
} from '@mui/material';
import { Visibility, VisibilityOff, PersonAdd } from '@mui/icons-material';
import { register, clearError } from '../store/slices/authSlice';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    phone: '',
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    dispatch(clearError());

    if (formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    const { confirmPassword, ...data } = formData;
    const result = await dispatch(register(data));
    if (register.fulfilled.match(result)) {
      navigate('/app/dashboard');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', py: 4 }}>
      <Container maxWidth="sm">
        <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <Avatar sx={{ m: 1, bgcolor: 'secondary.main', width: 56, height: 56 }}>
              <PersonAdd fontSize="large" />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              Create Account
            </Typography>
          </Box>

          {(error || formError) && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => { dispatch(clearError()); setFormError(''); }}>
              {error || formError}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField label="Full Name" fullWidth required margin="normal" value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })} autoFocus />
            <TextField label="Email Address" type="email" fullWidth required margin="normal" value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            <TextField label="Phone (Optional)" fullWidth margin="normal" value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            <TextField label="Role" select fullWidth margin="normal" value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
              <MenuItem value="customer">Customer</MenuItem>
              <MenuItem value="staff">Staff</MenuItem>
              <MenuItem value="manager">Manager</MenuItem>
            </TextField>
            <TextField
              label="Password" type={showPassword ? 'text' : 'password'} fullWidth required margin="normal"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField label="Confirm Password" type="password" fullWidth required margin="normal"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 3, mb: 2, py: 1.5 }}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>

          <Box textAlign="center">
            <Link component={RouterLink} to="/login" variant="body2">
              Already have an account? Sign in
            </Link>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Register;
