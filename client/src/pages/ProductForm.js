import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, TextField, Button,
  Grid, MenuItem, Divider,
} from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { createProduct, updateProduct, fetchProduct, clearProduct } from '../store/slices/productSlice';
import { fetchWarehouses } from '../store/slices/warehouseSlice';

const categories = [
  'Electronics', 'Clothing', 'Food & Beverage', 'Furniture',
  'Raw Materials', 'Automotive', 'Pharmaceuticals', 'Office Supplies',
  'Tools & Hardware', 'Other',
];

const ProductForm = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product } = useSelector((state) => state.products);
  const { warehouses } = useSelector((state) => state.warehouses);
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '', description: '', category: 'Electronics', sku: '',
    price: '', costPrice: '', stockQuantity: '', minimumStock: '10',
    maximumStock: '1000', warehouseId: '',
    warehouseLocation: { zone: '', aisle: '', shelf: '', bin: '' },
    weight: { value: '', unit: 'kg' },
    supplier: { name: '', contact: '' },
    tags: '',
  });

  useEffect(() => {
    dispatch(fetchWarehouses());
    if (isEdit) {
      dispatch(fetchProduct(id));
    }
    return () => { dispatch(clearProduct()); };
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || 'Electronics',
        sku: product.sku || '',
        price: product.price?.toString() || '',
        costPrice: product.costPrice?.toString() || '',
        stockQuantity: product.stockQuantity?.toString() || '',
        minimumStock: product.minimumStock?.toString() || '10',
        maximumStock: product.maximumStock?.toString() || '1000',
        warehouseId: product.warehouseId?._id || product.warehouseId || '',
        warehouseLocation: product.warehouseLocation || { zone: '', aisle: '', shelf: '', bin: '' },
        weight: product.weight || { value: '', unit: 'kg' },
        supplier: product.supplier || { name: '', contact: '' },
        tags: product.tags?.join(', ') || '',
      });
    }
  }, [product, isEdit]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      price: Number(formData.price),
      costPrice: Number(formData.costPrice),
      stockQuantity: Number(formData.stockQuantity),
      minimumStock: Number(formData.minimumStock),
      maximumStock: Number(formData.maximumStock),
      weight: { ...formData.weight, value: Number(formData.weight.value) },
      tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
    };

    let result;
    if (isEdit) {
      result = await dispatch(updateProduct({ id, ...data }));
      if (updateProduct.fulfilled.match(result)) {
        toast.success('Product updated!');
        navigate('/app/products');
      }
    } else {
      result = await dispatch(createProduct(data));
      if (createProduct.fulfilled.match(result)) {
        toast.success('Product created!');
        navigate('/app/products');
      }
    }

    if (result && result.meta?.rejectedWithValue) {
      toast.error(result.payload || 'Operation failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/app/products')}>Back</Button>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </Typography>
      </Box>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Basic Info */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Basic Information</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField label="Product Name" fullWidth required value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField label="Description" fullWidth multiline rows={3} value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField label="SKU" fullWidth required value={formData.sku}
                      onChange={(e) => handleChange('sku', e.target.value.toUpperCase())} disabled={isEdit} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField label="Category" select fullWidth required value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}>
                      {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField label="Sell Price ($)" type="number" fullWidth required value={formData.price}
                      onChange={(e) => handleChange('price', e.target.value)} inputProps={{ min: 0, step: 0.01 }} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField label="Cost Price ($)" type="number" fullWidth value={formData.costPrice}
                      onChange={(e) => handleChange('costPrice', e.target.value)} inputProps={{ min: 0, step: 0.01 }} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField label="Tags (comma separated)" fullWidth value={formData.tags}
                      onChange={(e) => handleChange('tags', e.target.value)} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Stock & Warehouse */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Stock & Location</Typography>
                <TextField label="Stock Quantity" type="number" fullWidth margin="normal" required
                  value={formData.stockQuantity}
                  onChange={(e) => handleChange('stockQuantity', e.target.value)} inputProps={{ min: 0 }} />
                <TextField label="Minimum Stock" type="number" fullWidth margin="normal"
                  value={formData.minimumStock}
                  onChange={(e) => handleChange('minimumStock', e.target.value)} inputProps={{ min: 0 }} />
                <TextField label="Maximum Stock" type="number" fullWidth margin="normal"
                  value={formData.maximumStock}
                  onChange={(e) => handleChange('maximumStock', e.target.value)} inputProps={{ min: 0 }} />
                <TextField label="Warehouse" select fullWidth margin="normal" required
                  value={formData.warehouseId}
                  onChange={(e) => handleChange('warehouseId', e.target.value)}>
                  {warehouses?.map((wh) => (
                    <MenuItem key={wh._id} value={wh._id}>{wh.name} ({wh.code})</MenuItem>
                  ))}
                </TextField>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom>Location</Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <TextField label="Zone" size="small" fullWidth value={formData.warehouseLocation.zone}
                      onChange={(e) => handleNestedChange('warehouseLocation', 'zone', e.target.value)} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField label="Aisle" size="small" fullWidth value={formData.warehouseLocation.aisle}
                      onChange={(e) => handleNestedChange('warehouseLocation', 'aisle', e.target.value)} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField label="Shelf" size="small" fullWidth value={formData.warehouseLocation.shelf}
                      onChange={(e) => handleNestedChange('warehouseLocation', 'shelf', e.target.value)} />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField label="Bin" size="small" fullWidth value={formData.warehouseLocation.bin}
                      onChange={(e) => handleNestedChange('warehouseLocation', 'bin', e.target.value)} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Supplier</Typography>
                <TextField label="Supplier Name" fullWidth margin="normal" value={formData.supplier.name}
                  onChange={(e) => handleNestedChange('supplier', 'name', e.target.value)} />
                <TextField label="Contact" fullWidth margin="normal" value={formData.supplier.contact}
                  onChange={(e) => handleNestedChange('supplier', 'contact', e.target.value)} />
              </CardContent>
            </Card>
          </Grid>

          {/* Submit */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={() => navigate('/app/products')}>Cancel</Button>
              <Button type="submit" variant="contained" startIcon={<Save />}>
                {isEdit ? 'Update Product' : 'Create Product'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default ProductForm;
