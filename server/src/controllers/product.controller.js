const Product = require('../models/Product');
const Notification = require('../models/Notification');
const Warehouse = require('../models/Warehouse');
const { cacheGet, cacheSet, cacheDel } = require('../config/redis');
const { emitInventoryUpdate, emitLowStockAlert } = require('../config/socket');

// @desc    Get all products
// @route   GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      warehouseId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      stockStatus,
    } = req.query;

    // Check cache
    const cacheKey = `products:${JSON.stringify(req.query)}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json(cached);

    const filter = { isActive: true };
    if (category) filter.category = category;
    if (warehouseId) filter.warehouseId = warehouseId;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (stockStatus === 'low') {
      filter.$expr = { $lte: ['$stockQuantity', '$minimumStock'] };
    } else if (stockStatus === 'out') {
      filter.stockQuantity = 0;
    }

    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const products = await Product.find(filter)
      .populate('warehouseId', 'name code')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort(sort);

    const total = await Product.countDocuments(filter);

    const result = {
      success: true,
      products,
      pagination: {
        current: Number(page),
        pages: Math.ceil(total / Number(limit)),
        total,
        limit: Number(limit),
      },
    };

    await cacheSet(cacheKey, result, 60);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('warehouseId', 'name code location');
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await cacheDel('products:*');

    // Update warehouse stock count
    if (product.warehouseId) {
      await Warehouse.findByIdAndUpdate(product.warehouseId, {
        $inc: { currentStock: product.stockQuantity },
      });
    }

    emitInventoryUpdate(product.warehouseId, {
      action: 'product_created',
      product: product.toJSON(),
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await cacheDel('products:*');

    emitInventoryUpdate(product.warehouseId, {
      action: 'product_updated',
      product: product.toJSON(),
    });

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    await cacheDel('products:*');

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update stock
// @route   PATCH /api/products/:id/stock
const updateStock = async (req, res, next) => {
  try {
    const { quantity, operation = 'set' } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const oldStock = product.stockQuantity;

    switch (operation) {
      case 'add':
        product.stockQuantity += quantity;
        product.lastRestocked = new Date();
        break;
      case 'subtract':
        if (product.stockQuantity < quantity) {
          return res.status(400).json({ error: 'Insufficient stock' });
        }
        product.stockQuantity -= quantity;
        break;
      case 'set':
        product.stockQuantity = quantity;
        if (quantity > oldStock) product.lastRestocked = new Date();
        break;
      default:
        return res.status(400).json({ error: 'Invalid operation. Use add, subtract, or set' });
    }

    await product.save();
    await cacheDel('products:*');

    // Update warehouse stock
    const stockDiff = product.stockQuantity - oldStock;
    if (stockDiff !== 0 && product.warehouseId) {
      await Warehouse.findByIdAndUpdate(product.warehouseId, {
        $inc: { currentStock: stockDiff },
      });
    }

    // Check for low stock
    if (product.stockQuantity <= product.minimumStock) {
      const notification = await Notification.create({
        type: product.stockQuantity === 0 ? 'out_of_stock' : 'low_stock',
        title: product.stockQuantity === 0 ? 'Out of Stock Alert' : 'Low Stock Alert',
        message: `${product.name} (SKU: ${product.sku}) stock is ${product.stockQuantity === 0 ? 'depleted' : `low at ${product.stockQuantity} units`}. Minimum: ${product.minimumStock}`,
        targetRoles: ['admin', 'manager'],
        priority: product.stockQuantity === 0 ? 'critical' : 'high',
        relatedEntity: { type: 'product', id: product._id },
        actionUrl: `/products/${product._id}`,
      });

      emitLowStockAlert({
        product: product.toJSON(),
        notification,
      });
    }

    emitInventoryUpdate(product.warehouseId, {
      action: 'stock_updated',
      product: product.toJSON(),
      oldStock,
      newStock: product.stockQuantity,
    });

    res.json({
      success: true,
      product,
      stockChange: { from: oldStock, to: product.stockQuantity, diff: stockDiff },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
const getLowStockProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$minimumStock'] },
    })
      .populate('warehouseId', 'name code')
      .sort({ stockQuantity: 1 });

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get products by category
// @route   GET /api/products/category/:category
const getProductsByCategory = async (req, res, next) => {
  try {
    const products = await Product.find({
      category: req.params.category,
      isActive: true,
    }).populate('warehouseId', 'name code');

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Search products
// @route   GET /api/products/search
const searchProducts = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'Search query is required' });

    const products = await Product.find({
      $text: { $search: q },
      isActive: true,
    })
      .populate('warehouseId', 'name code')
      .limit(20);

    res.json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
  getProductsByCategory,
  searchProducts,
};
