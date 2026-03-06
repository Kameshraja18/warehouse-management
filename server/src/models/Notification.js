const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'low_stock',
        'out_of_stock',
        'order_created',
        'order_status_changed',
        'stock_updated',
        'new_user',
        'system',
        'warehouse_alert',
      ],
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    targetRoles: [{
      type: String,
      enum: ['admin', 'manager', 'staff', 'customer'],
    }],
    readStatus: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    relatedEntity: {
      type: { type: String, enum: ['product', 'order', 'warehouse', 'user'] },
      id: { type: mongoose.Schema.Types.ObjectId },
    },
    actionUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ userId: 1, readStatus: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ targetRoles: 1 });

// Auto-delete notifications older than 30 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model('Notification', notificationSchema);
