const { body, param, query, validationResult } = require('express-validator');

// Middleware to check validation results
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// Auth validators
const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'manager', 'staff', 'customer']).withMessage('Invalid role'),
  validate,
];

const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

// Product validators
const productValidator = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stockQuantity').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('warehouseId').notEmpty().withMessage('Warehouse ID is required'),
  validate,
];

// Order validators
const orderValidator = [
  body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.product').notEmpty().withMessage('Product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  validate,
];

const statusValidator = [
  body('status')
    .isIn(['pending', 'confirmed', 'processing', 'picking', 'packing', 'shipped', 'delivered', 'cancelled', 'returned'])
    .withMessage('Invalid status'),
  validate,
];

// Warehouse validators
const warehouseValidator = [
  body('name').trim().notEmpty().withMessage('Warehouse name is required'),
  body('capacity.total').isFloat({ min: 0 }).withMessage('Capacity must be a positive number'),
  validate,
];

// ID param validator
const idParamValidator = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  validate,
];

// Pagination query validator
const paginationValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  validate,
];

module.exports = {
  validate,
  registerValidator,
  loginValidator,
  productValidator,
  orderValidator,
  statusValidator,
  warehouseValidator,
  idParamValidator,
  paginationValidator,
};
