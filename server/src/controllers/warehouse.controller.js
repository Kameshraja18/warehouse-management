const Warehouse = require('../models/Warehouse');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get all warehouses
// @route   GET /api/warehouse
const getWarehouses = async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find({ isActive: true })
      .populate('manager', 'name email')
      .sort({ name: 1 });

    res.json({ success: true, count: warehouses.length, warehouses });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single warehouse
// @route   GET /api/warehouse/:id
const getWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id)
      .populate('manager', 'name email phone');

    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    res.json({ success: true, warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Create warehouse
// @route   POST /api/warehouse
const createWarehouse = async (req, res, next) => {
  try {
    // Auto-generate code
    if (!req.body.code) {
      const count = await Warehouse.countDocuments();
      req.body.code = `WH-${String(count + 1).padStart(3, '0')}`;
    }

    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Update warehouse
// @route   PUT /api/warehouse/:id
const updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    res.json({ success: true, warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete warehouse
// @route   DELETE /api/warehouse/:id
const deleteWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    // Check if warehouse has products
    const productCount = await Product.countDocuments({ warehouseId: req.params.id, isActive: true });
    if (productCount > 0) {
      return res.status(400).json({
        error: `Cannot delete warehouse with ${productCount} active products. Move or deactivate products first.`,
      });
    }

    warehouse.isActive = false;
    await warehouse.save();

    res.json({ success: true, message: 'Warehouse deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get warehouse inventory
// @route   GET /api/warehouse/:id/inventory
const getWarehouseInventory = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, category, sortBy = 'name' } = req.query;

    const filter = { warehouseId: req.params.id, isActive: true };
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort(sortBy);

    const total = await Product.countDocuments(filter);

    // Aggregated category counts
    const categoryStats = await Product.aggregate([
      { $match: { warehouseId: require('mongoose').Types.ObjectId.createFromHexString(req.params.id), isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$stockQuantity' },
          totalValue: { $sum: { $multiply: ['$price', '$stockQuantity'] } },
        },
      },
      { $sort: { totalValue: -1 } },
    ]);

    res.json({
      success: true,
      products,
      categoryStats,
      pagination: { current: Number(page), pages: Math.ceil(total / Number(limit)), total },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get warehouse stats
// @route   GET /api/warehouse/:id/stats
const getWarehouseStats = async (req, res, next) => {
  try {
    const warehouseId = req.params.id;

    const warehouse = await Warehouse.findById(warehouseId);
    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    const totalProducts = await Product.countDocuments({ warehouseId, isActive: true });
    const lowStockCount = await Product.countDocuments({
      warehouseId,
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$minimumStock'] },
    });
    const outOfStockCount = await Product.countDocuments({
      warehouseId,
      isActive: true,
      stockQuantity: 0,
    });

    const inventoryValue = await Product.aggregate([
      { $match: { warehouseId: require('mongoose').Types.ObjectId.createFromHexString(warehouseId), isActive: true } },
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ['$price', '$stockQuantity'] } },
          totalCostValue: { $sum: { $multiply: ['$costPrice', '$stockQuantity'] } },
          totalItems: { $sum: '$stockQuantity' },
        },
      },
    ]);

    const recentOrders = await Order.countDocuments({
      warehouseId,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    });

    res.json({
      success: true,
      stats: {
        warehouse: warehouse.toJSON(),
        totalProducts,
        lowStockCount,
        outOfStockCount,
        inventoryValue: inventoryValue[0] || { totalValue: 0, totalCostValue: 0, totalItems: 0 },
        recentOrders,
        utilization: warehouse.utilization,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWarehouses,
  getWarehouse,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouseInventory,
  getWarehouseStats,
};
