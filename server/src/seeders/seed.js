const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const User = require('../models/User');
const Product = require('../models/Product');
const Warehouse = require('../models/Warehouse');
const Order = require('../models/Order');
const Notification = require('../models/Notification');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Warehouse.deleteMany({}),
      Order.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create warehouses
    const warehouses = await Warehouse.create([
      {
        name: 'Main Distribution Center',
        code: 'WH-001',
        location: {
          address: '123 Industrial Ave',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'US',
        },
        capacity: { total: 50000, unit: 'sqft' },
        currentStock: 0,
        zones: [
          { name: 'Zone A', type: 'storage', capacity: 20000 },
          { name: 'Zone B', type: 'receiving', capacity: 10000 },
          { name: 'Zone C', type: 'shipping', capacity: 10000 },
          { name: 'Zone D', type: 'picking', capacity: 10000 },
        ],
        contactInfo: { phone: '212-555-0100', email: 'main@warehouse.com' },
      },
      {
        name: 'West Coast Warehouse',
        code: 'WH-002',
        location: {
          address: '456 Pacific Blvd',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'US',
        },
        capacity: { total: 35000, unit: 'sqft' },
        currentStock: 0,
        zones: [
          { name: 'Zone A', type: 'storage', capacity: 15000 },
          { name: 'Zone B', type: 'receiving', capacity: 10000 },
          { name: 'Zone C', type: 'shipping', capacity: 10000 },
        ],
        contactInfo: { phone: '310-555-0200', email: 'west@warehouse.com' },
      },
      {
        name: 'South Regional Hub',
        code: 'WH-003',
        location: {
          address: '789 Commerce Dr',
          city: 'Houston',
          state: 'TX',
          zipCode: '77001',
          country: 'US',
        },
        capacity: { total: 25000, unit: 'sqft' },
        currentStock: 0,
        zones: [
          { name: 'Zone A', type: 'storage', capacity: 15000 },
          { name: 'Zone B', type: 'packing', capacity: 10000 },
        ],
        contactInfo: { phone: '713-555-0300', email: 'south@warehouse.com' },
      },
    ]);
    console.log('Created warehouses');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@wms.com',
        password: 'admin123',
        role: 'admin',
        phone: '212-555-0001',
      },
      {
        name: 'John Manager',
        email: 'manager@wms.com',
        password: 'manager123',
        role: 'manager',
        warehouseId: warehouses[0]._id,
        phone: '212-555-0002',
      },
      {
        name: 'Sarah Staff',
        email: 'staff@wms.com',
        password: 'staff123',
        role: 'staff',
        warehouseId: warehouses[0]._id,
        phone: '212-555-0003',
      },
      {
        name: 'Mike Staff',
        email: 'mike@wms.com',
        password: 'staff123',
        role: 'staff',
        warehouseId: warehouses[1]._id,
        phone: '310-555-0001',
      },
      {
        name: 'Alice Customer',
        email: 'customer@wms.com',
        password: 'customer123',
        role: 'customer',
        phone: '555-0004',
      },
      {
        name: 'Bob Customer',
        email: 'bob@wms.com',
        password: 'customer123',
        role: 'customer',
        phone: '555-0005',
      },
    ]);
    console.log('Created users');

    // Assign managers
    warehouses[0].manager = users[1]._id;
    warehouses[1].manager = users[1]._id;
    await warehouses[0].save();
    await warehouses[1].save();

    // Create products
    const products = await Product.create([
      {
        name: 'Laptop Pro 15"',
        description: 'High-performance laptop with 16GB RAM and 512GB SSD',
        category: 'Electronics',
        sku: 'ELEC-LP15-001',
        price: 1299.99,
        costPrice: 899.99,
        stockQuantity: 150,
        minimumStock: 20,
        maximumStock: 500,
        warehouseId: warehouses[0]._id,
        warehouseLocation: { zone: 'A', aisle: '1', shelf: '3', bin: 'B2' },
        weight: { value: 2.1, unit: 'kg' },
        supplier: { name: 'TechParts Inc', contact: 'tech@supplier.com' },
        tags: ['laptop', 'computer', 'electronics'],
      },
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with USB receiver',
        category: 'Electronics',
        sku: 'ELEC-WM-002',
        price: 29.99,
        costPrice: 12.50,
        stockQuantity: 500,
        minimumStock: 50,
        maximumStock: 1000,
        warehouseId: warehouses[0]._id,
        warehouseLocation: { zone: 'A', aisle: '2', shelf: '1', bin: 'A1' },
        weight: { value: 0.1, unit: 'kg' },
        tags: ['mouse', 'wireless', 'accessories'],
      },
      {
        name: 'USB-C Hub',
        description: '7-in-1 USB-C hub with HDMI, USB 3.0, SD card reader',
        category: 'Electronics',
        sku: 'ELEC-HUB-003',
        price: 49.99,
        costPrice: 22.00,
        stockQuantity: 8,
        minimumStock: 25,
        maximumStock: 300,
        warehouseId: warehouses[0]._id,
        warehouseLocation: { zone: 'A', aisle: '2', shelf: '2', bin: 'C1' },
        tags: ['usb', 'hub', 'accessories'],
      },
      {
        name: 'Mechanical Keyboard',
        description: 'RGB mechanical keyboard with Cherry MX switches',
        category: 'Electronics',
        sku: 'ELEC-KB-004',
        price: 89.99,
        costPrice: 45.00,
        stockQuantity: 200,
        minimumStock: 30,
        warehouseId: warehouses[0]._id,
        warehouseLocation: { zone: 'A', aisle: '1', shelf: '2', bin: 'A3' },
        tags: ['keyboard', 'mechanical', 'rgb'],
      },
      {
        name: 'Office Chair Ergonomic',
        description: 'Adjustable ergonomic office chair with lumbar support',
        category: 'Furniture',
        sku: 'FURN-CH-001',
        price: 349.99,
        costPrice: 180.00,
        stockQuantity: 45,
        minimumStock: 10,
        warehouseId: warehouses[1]._id,
        warehouseLocation: { zone: 'A', aisle: '5', shelf: '1', bin: 'D1' },
        weight: { value: 15.0, unit: 'kg' },
        tags: ['chair', 'office', 'ergonomic'],
      },
      {
        name: 'Standing Desk',
        description: 'Electric adjustable standing desk, 60x30 inches',
        category: 'Furniture',
        sku: 'FURN-SD-002',
        price: 599.99,
        costPrice: 320.00,
        stockQuantity: 25,
        minimumStock: 5,
        warehouseId: warehouses[1]._id,
        warehouseLocation: { zone: 'A', aisle: '6', shelf: '1', bin: 'A1' },
        weight: { value: 35.0, unit: 'kg' },
        tags: ['desk', 'standing', 'adjustable'],
      },
      {
        name: 'Premium Coffee Beans 1kg',
        description: 'Arabica coffee beans, medium roast, fair trade',
        category: 'Food & Beverage',
        sku: 'FOOD-CB-001',
        price: 24.99,
        costPrice: 14.00,
        stockQuantity: 3,
        minimumStock: 50,
        warehouseId: warehouses[2]._id,
        warehouseLocation: { zone: 'A', aisle: '1', shelf: '1', bin: 'A1' },
        weight: { value: 1.0, unit: 'kg' },
        tags: ['coffee', 'beverage', 'organic'],
      },
      {
        name: 'Power Drill Kit',
        description: '20V cordless drill with 30-piece accessory kit',
        category: 'Tools & Hardware',
        sku: 'TOOL-PD-001',
        price: 129.99,
        costPrice: 68.00,
        stockQuantity: 80,
        minimumStock: 15,
        warehouseId: warehouses[2]._id,
        warehouseLocation: { zone: 'A', aisle: '3', shelf: '2', bin: 'B1' },
        weight: { value: 2.5, unit: 'kg' },
        tags: ['drill', 'power tool', 'cordless'],
      },
      {
        name: 'Printer Paper A4 (500 sheets)',
        description: 'Multi-purpose A4 printer paper, 80gsm, 500 sheets per ream',
        category: 'Office Supplies',
        sku: 'OFFC-PP-001',
        price: 8.99,
        costPrice: 4.50,
        stockQuantity: 1000,
        minimumStock: 100,
        warehouseId: warehouses[0]._id,
        warehouseLocation: { zone: 'B', aisle: '1', shelf: '1', bin: 'A1' },
        weight: { value: 2.5, unit: 'kg' },
        tags: ['paper', 'office', 'printer'],
      },
      {
        name: 'Cotton T-Shirt (Black)',
        description: 'Premium cotton t-shirt, unisex, black',
        category: 'Clothing',
        sku: 'CLTH-TS-001',
        price: 19.99,
        costPrice: 7.50,
        stockQuantity: 0,
        minimumStock: 50,
        warehouseId: warehouses[1]._id,
        warehouseLocation: { zone: 'A', aisle: '2', shelf: '3', bin: 'C2' },
        weight: { value: 0.2, unit: 'kg' },
        tags: ['t-shirt', 'cotton', 'clothing'],
      },
    ]);
    console.log('Created products');

    // Update warehouse stock counts
    for (const wh of warehouses) {
      const totalStock = await Product.aggregate([
        { $match: { warehouseId: wh._id, isActive: true } },
        { $group: { _id: null, total: { $sum: '$stockQuantity' } } },
      ]);
      wh.currentStock = totalStock[0]?.total || 0;
      await wh.save();
    }

    // Create sample orders
    const orders = await Order.create([
      {
        orderNumber: 'ORD-2026-00001',
        customerId: users[4]._id,
        items: [
          {
            product: products[0]._id,
            productName: products[0].name,
            sku: products[0].sku,
            quantity: 2,
            unitPrice: products[0].price,
            totalPrice: products[0].price * 2,
          },
          {
            product: products[1]._id,
            productName: products[1].name,
            sku: products[1].sku,
            quantity: 3,
            unitPrice: products[1].price,
            totalPrice: products[1].price * 3,
          },
        ],
        status: 'delivered',
        totalAmount: 2689.95,
        tax: 215.20,
        shippingCost: 0,
        grandTotal: 2905.15,
        warehouseId: warehouses[0]._id,
        shippingAddress: {
          street: '100 Customer St',
          city: 'New York',
          state: 'NY',
          zipCode: '10002',
          country: 'US',
        },
        priority: 'medium',
        statusHistory: [
          { status: 'pending', changedBy: users[4]._id, notes: 'Order created' },
          { status: 'confirmed', changedBy: users[1]._id },
          { status: 'processing', changedBy: users[2]._id },
          { status: 'shipped', changedBy: users[2]._id },
          { status: 'delivered', changedBy: users[2]._id },
        ],
      },
      {
        orderNumber: 'ORD-2026-00002',
        customerId: users[5]._id,
        items: [
          {
            product: products[4]._id,
            productName: products[4].name,
            sku: products[4].sku,
            quantity: 1,
            unitPrice: products[4].price,
            totalPrice: products[4].price,
          },
        ],
        status: 'processing',
        totalAmount: 349.99,
        tax: 28.00,
        shippingCost: 15,
        grandTotal: 392.99,
        warehouseId: warehouses[1]._id,
        shippingAddress: {
          street: '200 Buyer Ave',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90002',
          country: 'US',
        },
        priority: 'high',
        statusHistory: [
          { status: 'pending', changedBy: users[5]._id, notes: 'Order created' },
          { status: 'confirmed', changedBy: users[1]._id },
          { status: 'processing', changedBy: users[3]._id },
        ],
      },
      {
        orderNumber: 'ORD-2026-00003',
        customerId: users[4]._id,
        items: [
          {
            product: products[3]._id,
            productName: products[3].name,
            sku: products[3].sku,
            quantity: 5,
            unitPrice: products[3].price,
            totalPrice: products[3].price * 5,
          },
          {
            product: products[8]._id,
            productName: products[8].name,
            sku: products[8].sku,
            quantity: 10,
            unitPrice: products[8].price,
            totalPrice: products[8].price * 10,
          },
        ],
        status: 'pending',
        totalAmount: 539.85,
        tax: 43.19,
        shippingCost: 0,
        grandTotal: 583.04,
        warehouseId: warehouses[0]._id,
        shippingAddress: {
          street: '100 Customer St',
          city: 'New York',
          state: 'NY',
          zipCode: '10002',
          country: 'US',
        },
        priority: 'medium',
        statusHistory: [
          { status: 'pending', changedBy: users[4]._id, notes: 'Order created' },
        ],
      },
    ]);
    console.log('Created orders');

    // Create notifications
    await Notification.create([
      {
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'USB-C Hub (SKU: ELEC-HUB-003) stock is low at 8 units. Minimum: 25',
        targetRoles: ['admin', 'manager'],
        priority: 'high',
        relatedEntity: { type: 'product', id: products[2]._id },
        actionUrl: `/products/${products[2]._id}`,
      },
      {
        type: 'out_of_stock',
        title: 'Out of Stock Alert',
        message: 'Cotton T-Shirt Black (SKU: CLTH-TS-001) is out of stock!',
        targetRoles: ['admin', 'manager'],
        priority: 'critical',
        relatedEntity: { type: 'product', id: products[9]._id },
        actionUrl: `/products/${products[9]._id}`,
      },
      {
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'Premium Coffee Beans (SKU: FOOD-CB-001) stock is low at 3 units. Minimum: 50',
        targetRoles: ['admin', 'manager'],
        priority: 'high',
        relatedEntity: { type: 'product', id: products[6]._id },
        actionUrl: `/products/${products[6]._id}`,
      },
      {
        type: 'order_created',
        title: 'New Order',
        message: 'New order ORD-2026-00003 created by Alice Customer. Total: $583.04',
        targetRoles: ['admin', 'manager', 'staff'],
        priority: 'medium',
        relatedEntity: { type: 'order', id: orders[2]._id },
        actionUrl: `/orders/${orders[2]._id}`,
      },
    ]);
    console.log('Created notifications');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('  Admin:    admin@wms.com    / admin123');
    console.log('  Manager:  manager@wms.com  / manager123');
    console.log('  Staff:    staff@wms.com    / staff123');
    console.log('  Customer: customer@wms.com / customer123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
