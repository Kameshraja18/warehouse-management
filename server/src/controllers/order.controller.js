const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { emitOrderUpdate, emitNotification } = require('../config/socket');

// @desc    Get all orders
// @route   GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const orders = await Order.find(filter)
      .populate('customerId', 'name email')
      .populate('items.product', 'name sku price')
      .populate('assignedTo', 'name')
      .populate('warehouseId', 'name')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort(sort);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      orders,
      pagination: {
        current: Number(page),
        pages: Math.ceil(total / Number(limit)),
        total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId', 'name email phone')
      .populate('items.product', 'name sku price stockQuantity')
      .populate('assignedTo', 'name email')
      .populate('warehouseId', 'name location')
      .populate('statusHistory.changedBy', 'name');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Customers can only see their own orders
    if (req.user.role === 'customer' && order.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Create order
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, priority, notes, warehouseId } = req.body;

    // Validate and calculate item prices
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ error: `Product ${item.product} not found` });
      }
      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`,
        });
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal,
      });
    }

    const tax = totalAmount * 0.08; // 8% tax
    const shippingCost = totalAmount > 500 ? 0 : 15;
    const grandTotal = totalAmount + tax + shippingCost;

    const order = await Order.create({
      customerId: req.user._id,
      items: orderItems,
      totalAmount,
      tax: Math.round(tax * 100) / 100,
      shippingCost,
      grandTotal: Math.round(grandTotal * 100) / 100,
      shippingAddress,
      priority: priority || 'medium',
      notes,
      warehouseId,
      statusHistory: [
        {
          status: 'pending',
          changedBy: req.user._id,
          notes: 'Order created',
        },
      ],
    });

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stockQuantity: -item.quantity },
      });
    }

    // Create notification
    await Notification.create({
      type: 'order_created',
      title: 'New Order',
      message: `New order ${order.orderNumber} created by ${req.user.name}. Total: $${grandTotal.toFixed(2)}`,
      targetRoles: ['admin', 'manager', 'staff'],
      priority: priority === 'urgent' ? 'high' : 'medium',
      relatedEntity: { type: 'order', id: order._id },
      actionUrl: `/orders/${order._id}`,
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('customerId', 'name email')
      .populate('items.product', 'name sku');

    emitOrderUpdate({
      action: 'order_created',
      order: populatedOrder,
    });

    res.status(201).json({ success: true, order: populatedOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Status flow validation
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['picking', 'cancelled'],
      picking: ['packing'],
      packing: ['shipped'],
      shipped: ['delivered'],
      delivered: ['returned'],
      cancelled: [],
      returned: [],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      return res.status(400).json({
        error: `Cannot transition from '${order.status}' to '${status}'`,
      });
    }

    // If cancelled, restore stock
    if (status === 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockQuantity: item.quantity },
        });
      }
    }

    order.status = status;
    order.statusHistory.push({
      status,
      changedBy: req.user._id,
      notes: notes || `Status changed to ${status}`,
    });

    if (status === 'shipped' && req.body.trackingNumber) {
      order.trackingNumber = req.body.trackingNumber;
    }
    if (req.body.estimatedDelivery) {
      order.estimatedDelivery = req.body.estimatedDelivery;
    }
    if (req.body.assignedTo) {
      order.assignedTo = req.body.assignedTo;
    }

    await order.save();

    // Notify customer
    await Notification.create({
      type: 'order_status_changed',
      title: 'Order Status Update',
      message: `Order ${order.orderNumber} status changed to ${status}`,
      userId: order.customerId,
      priority: 'medium',
      relatedEntity: { type: 'order', id: order._id },
      actionUrl: `/orders/${order._id}`,
    });

    emitOrderUpdate({ action: 'status_changed', order });
    emitNotification(order.customerId, {
      type: 'order_status_changed',
      message: `Order ${order.orderNumber} is now ${status}`,
    });

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my orders (customer)
// @route   GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = { customerId: req.user._id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('items.product', 'name sku price')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      orders,
      pagination: {
        current: Number(page),
        pages: Math.ceil(total / Number(limit)),
        total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete order (Admin)
// @route   DELETE /api/orders/:id
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!['pending', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ error: 'Can only delete pending or cancelled orders' });
    }

    // Restore stock if pending
    if (order.status === 'pending') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockQuantity: item.quantity },
        });
      }
    }

    await Order.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats
const getOrderStats = async (req, res, next) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$grandTotal' },
          avgOrderValue: { $avg: '$grandTotal' },
        },
      },
    ]);

    const monthlyStats = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$grandTotal' },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $nin: ['cancelled', 'returned'] } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]);

    res.json({
      success: true,
      stats: {
        byStatus: stats,
        monthly: monthlyStats,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getMyOrders,
  deleteOrder,
  getOrderStats,
};
