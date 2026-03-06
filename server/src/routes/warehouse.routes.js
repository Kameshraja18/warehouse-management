const express = require('express');
const router = express.Router();
const {
  getWarehouses,
  getWarehouse,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouseInventory,
  getWarehouseStats,
} = require('../controllers/warehouse.controller');
const { protect, authorize } = require('../middleware/auth');
const { warehouseValidator, idParamValidator } = require('../middleware/validators');

/**
 * @swagger
 * /api/warehouse:
 *   get:
 *     summary: Get all warehouses
 *     tags: [Warehouse]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of warehouses }
 */
router.get('/', protect, getWarehouses);
router.get('/:id', protect, idParamValidator, getWarehouse);
router.get('/:id/inventory', protect, idParamValidator, getWarehouseInventory);
router.get('/:id/stats', protect, authorize('admin', 'manager'), idParamValidator, getWarehouseStats);

/**
 * @swagger
 * /api/warehouse:
 *   post:
 *     summary: Create a new warehouse
 *     tags: [Warehouse]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Warehouse created }
 */
router.post('/', protect, authorize('admin'), warehouseValidator, createWarehouse);
router.put('/:id', protect, authorize('admin'), idParamValidator, updateWarehouse);
router.delete('/:id', protect, authorize('admin'), idParamValidator, deleteWarehouse);

module.exports = router;
