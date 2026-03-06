const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
  getProductsByCategory,
  searchProducts,
} = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');
const { productValidator, idParamValidator, paginationValidator } = require('../middleware/validators');

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products with pagination and filters
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of products }
 */
router.get('/', protect, paginationValidator, getProducts);
router.get('/low-stock', protect, authorize('admin', 'manager'), getLowStockProducts);
router.get('/search', protect, searchProducts);
router.get('/category/:category', protect, getProductsByCategory);
router.get('/:id', protect, idParamValidator, getProduct);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Product created }
 */
router.post('/', protect, authorize('admin', 'manager', 'staff'), productValidator, createProduct);
router.put('/:id', protect, authorize('admin', 'manager', 'staff'), idParamValidator, updateProduct);
router.delete('/:id', protect, authorize('admin', 'manager'), idParamValidator, deleteProduct);

/**
 * @swagger
 * /api/products/{id}/stock:
 *   patch:
 *     summary: Update product stock
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity: { type: number }
 *               operation: { type: string, enum: [add, subtract, set] }
 *     responses:
 *       200: { description: Stock updated }
 */
router.patch('/:id/stock', protect, authorize('admin', 'manager', 'staff'), idParamValidator, updateStock);

module.exports = router;
