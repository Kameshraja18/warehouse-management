const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: [
        'Electronics',
        'Clothing',
        'Food & Beverage',
        'Furniture',
        'Raw Materials',
        'Automotive',
        'Pharmaceuticals',
        'Office Supplies',
        'Tools & Hardware',
        'Other',
      ],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    barcode: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    costPrice: {
      type: Number,
      default: 0,
      min: [0, 'Cost price cannot be negative'],
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    minimumStock: {
      type: Number,
      default: 10,
      min: [0, 'Minimum stock cannot be negative'],
    },
    maximumStock: {
      type: Number,
      default: 1000,
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: [true, 'Warehouse is required'],
    },
    warehouseLocation: {
      zone: { type: String, trim: true },
      aisle: { type: String, trim: true },
      shelf: { type: String, trim: true },
      bin: { type: String, trim: true },
    },
    weight: {
      value: { type: Number, default: 0 },
      unit: { type: String, enum: ['kg', 'lb', 'oz', 'g'], default: 'kg' },
    },
    dimensions: {
      length: { type: Number, default: 0 },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
      unit: { type: String, enum: ['cm', 'in', 'm'], default: 'cm' },
    },
    supplier: {
      name: { type: String, trim: true },
      contact: { type: String, trim: true },
    },
    images: [{ type: String }],
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: [{ type: String, trim: true }],
    lastRestocked: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ category: 1 });
productSchema.index({ warehouseId: 1 });
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ stockQuantity: 1, minimumStock: 1 });

// Virtual for stock status
productSchema.virtual('stockStatus').get(function () {
  if (this.stockQuantity === 0) return 'out_of_stock';
  if (this.stockQuantity <= this.minimumStock) return 'low_stock';
  if (this.stockQuantity >= this.maximumStock) return 'overstocked';
  return 'in_stock';
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
