const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Warehouse = require('../models/Warehouse');
const Notification = require('../models/Notification');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const { role } = req.user;
    const stats = {};

    // Common stats
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    if (['admin', 'manager'].includes(role)) {
      // Total counts
      stats.totalProducts = await Product.countDocuments({ isActive: true });
      stats.totalOrders = await Order.countDocuments();
      stats.totalWarehouses = await Warehouse.countDocuments({ isActive: true });

      if (role === 'admin') {
        stats.totalUsers = await User.countDocuments();
        stats.usersByRole = await User.aggregate([
          { $group: { _id: '$role', count: { $sum: 1 } } },
        ]);
      }

      // Low stock alerts
      stats.lowStockProducts = await Product.countDocuments({
        isActive: true,
        $expr: { $lte: ['$stockQuantity', '$minimumStock'] },
      });

      stats.outOfStockProducts = await Product.countDocuments({
        isActive: true,
        stockQuantity: 0,
      });

      // Order stats
      stats.ordersByStatus = await Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);

      stats.recentOrders = await Order.find()
        .populate('customerId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('orderNumber status totalAmount grandTotal createdAt customerId');

      // Revenue stats
      const revenueStats = await Order.aggregate([
        { $match: { status: { $nin: ['cancelled', 'returned'] } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$grandTotal' },
            avgOrderValue: { $avg: '$grandTotal' },
            orderCount: { $sum: 1 },
          },
        },
      ]);
      stats.revenue = revenueStats[0] || { totalRevenue: 0, avgOrderValue: 0, orderCount: 0 };

      // Monthly revenue trend
      stats.monthlyRevenue = await Order.aggregate([
        { $match: { status: { $nin: ['cancelled', 'returned'] }, createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
        {
          $group: {
            _id: { month: { $month: '$createdAt' } },
            revenue: { $sum: '$grandTotal' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.month': 1 } },
      ]);

      // Inventory value
      const invValue = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalValue: { $sum: { $multiply: ['$price', '$stockQuantity'] } },
            totalItems: { $sum: '$stockQuantity' },
          },
        },
      ]);
      stats.inventoryValue = invValue[0] || { totalValue: 0, totalItems: 0 };

      // Category distribution
      stats.categoryDistribution = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalStock: { $sum: '$stockQuantity' },
            value: { $sum: { $multiply: ['$price', '$stockQuantity'] } },
          },
        },
        { $sort: { value: -1 } },
      ]);

      // Recent activity (last 7 days orders)
      stats.weeklyOrderCount = await Order.countDocuments({
        createdAt: { $gte: sevenDaysAgo },
      });

      // Warehouse utilization
      stats.warehouseUtilization = await Warehouse.find({ isActive: true })
        .select('name capacity currentStock')
        .sort({ name: 1 });
    }

    if (role === 'staff') {
      // Staff sees their warehouse data
      const warehouseId = req.user.warehouseId;
      if (warehouseId) {
        stats.warehouseProducts = await Product.countDocuments({
          warehouseId,
          isActive: true,
        });
        stats.lowStockProducts = await Product.countDocuments({
          warehouseId,
          isActive: true,
          $expr: { $lte: ['$stockQuantity', '$minimumStock'] },
        });
        stats.pendingOrders = await Order.countDocuments({
          warehouseId,
          status: { $in: ['pending', 'confirmed', 'processing', 'picking', 'packing'] },
        });
        stats.recentOrders = await Order.find({ warehouseId })
          .sort({ createdAt: -1 })
          .limit(10)
          .select('orderNumber status totalAmount createdAt');
      }
    }

    if (role === 'customer') {
      stats.myOrders = await Order.countDocuments({ customerId: req.user._id });
      stats.pendingOrders = await Order.countDocuments({
        customerId: req.user._id,
        status: { $in: ['pending', 'confirmed', 'processing', 'picking', 'packing', 'shipped'] },
      });
      stats.deliveredOrders = await Order.countDocuments({
        customerId: req.user._id,
        status: 'delivered',
      });
      stats.recentOrders = await Order.find({ customerId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderNumber status grandTotal createdAt');
    }

    // Unread notifications
    stats.unreadNotifications = await Notification.countDocuments({
      $or: [{ userId: req.user._id }, { targetRoles: req.user.role }],
      readStatus: false,
    });

    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
