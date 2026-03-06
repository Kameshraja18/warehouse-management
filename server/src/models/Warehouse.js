const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Warehouse name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    code: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
    },
    location: {
      address: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipCode: { type: String, trim: true },
      country: { type: String, trim: true, default: 'US' },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    capacity: {
      total: { type: Number, required: true, min: 0 },
      unit: { type: String, enum: ['sqft', 'sqm', 'pallets'], default: 'sqft' },
    },
    currentStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    zones: [
      {
        name: { type: String, trim: true },
        type: { type: String, enum: ['storage', 'receiving', 'shipping', 'picking', 'packing'] },
        capacity: { type: Number, default: 0 },
      },
    ],
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    contactInfo: {
      phone: { type: String, trim: true },
      email: { type: String, trim: true },
    },
    operatingHours: {
      open: { type: String, default: '08:00' },
      close: { type: String, default: '18:00' },
      timezone: { type: String, default: 'America/New_York' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    features: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

// Indexes
warehouseSchema.index({ code: 1 });
warehouseSchema.index({ isActive: 1 });

// Virtual for utilization percentage
warehouseSchema.virtual('utilization').get(function () {
  if (!this.capacity || !this.capacity.total || this.capacity.total === 0) return 0;
  return Math.round((this.currentStock / this.capacity.total) * 100);
});

warehouseSchema.set('toJSON', { virtuals: true });
warehouseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Warehouse', warehouseSchema);
