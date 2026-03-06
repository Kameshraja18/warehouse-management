const { Server } = require('socket.io');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join room based on user role or warehouse
    socket.on('join-warehouse', (warehouseId) => {
      socket.join(`warehouse-${warehouseId}`);
      console.log(`User joined warehouse-${warehouseId}`);
    });

    socket.on('join-role', (role) => {
      socket.join(`role-${role}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

// Emit events
const emitInventoryUpdate = (warehouseId, data) => {
  if (io) {
    io.to(`warehouse-${warehouseId}`).emit('inventory-update', data);
    io.emit('inventory-update', data); // broadcast to all
  }
};

const emitOrderUpdate = (data) => {
  if (io) {
    io.emit('order-update', data);
  }
};

const emitNotification = (userId, data) => {
  if (io) {
    io.emit(`notification-${userId}`, data);
  }
};

const emitLowStockAlert = (data) => {
  if (io) {
    io.to('role-admin').emit('low-stock-alert', data);
    io.to('role-manager').emit('low-stock-alert', data);
    io.emit('low-stock-alert', data);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitInventoryUpdate,
  emitOrderUpdate,
  emitNotification,
  emitLowStockAlert,
};
