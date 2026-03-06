const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getMyOrders,
  deleteOrder,
  getOrderStats,
} = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');
const { orderValidator, statusValidator, idParamValidator } = require('../middleware/validators');

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders with filters
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of orders }
 */
router.get('/', protect, authorize('admin', 'manager', 'staff'), getOrders);
router.get('/my-orders', protect, getMyOrders);
router.get('/stats', protect, authorize('admin', 'manager'), getOrderStats);
router.get('/:id', protect, idParamValidator, getOrder);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Order created }
 */
router.post('/', protect, orderValidator, createOrder);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Update order status
 *     tags: [Orders]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Status updated }
 */
router.patch('/:id/status', protect, authorize('admin', 'manager', 'staff'), idParamValidator, statusValidator, updateOrderStatus);
router.delete('/:id', protect, authorize('admin'), idParamValidator, deleteOrder);

module.exports = router;
