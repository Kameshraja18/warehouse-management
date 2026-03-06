# Warehouse Management System (WMS)

A full-stack **Warehouse Management System** built with the **MERN Stack** (MongoDB, Express.js, React, Node.js) featuring real-time inventory tracking, order processing, role-based access control, and comprehensive analytics.

---

## Features

- **Real-Time Inventory Tracking** — Socket.io powered live stock updates and low-stock alerts
- **Order Processing** — Full order lifecycle from creation to delivery with status tracking
- **Role-Based Access Control** — 4 user roles: Admin, Manager, Staff, Customer
- **Multi-Warehouse Support** — Manage multiple warehouses with zone-based location tracking
- **Analytics Dashboard** — Charts and KPIs with Recharts for revenue, orders, inventory metrics
- **Product Management** — CRUD with categories, SKU, stock levels, supplier info
- **Notifications** — Real-time alerts for low stock, new orders, status changes
- **Redis Caching** — Optional Redis integration with graceful fallback
- **API Documentation** — Swagger/OpenAPI docs at `/api-docs`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Material-UI v6, Redux Toolkit, React Router v6 |
| **Backend** | Node.js, Express.js 4.21 |
| **Database** | MongoDB with Mongoose 8.7 |
| **Real-Time** | Socket.io 4.8 |
| **Caching** | Redis (ioredis) — optional |
| **Auth** | JWT + bcryptjs |
| **Charts** | Recharts 2.12 |

---

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **MongoDB** (local or Atlas cloud)
- **Redis** (optional — app works without it)

---

## Quick Start

### 1. Clone & Install

```bash
# Install all dependencies (server + client)
npm run install:all
```

### 2. Configure Environment

Create `server/.env` (a `.env.example` is provided):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/warehouse_management
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRE=7d
REDIS_HOST=localhost
REDIS_PORT=6379
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### 3. Seed Database

```bash
npm run seed
```

This creates sample data: 3 warehouses, 6 users, 10 products, 3 orders, and 4 notifications.

**Demo Credentials:**

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@wms.com | admin123 |
| Manager | manager@wms.com | manager123 |
| Staff | staff1@wms.com | staff123 |
| Customer | customer1@wms.com | customer123 |

### 4. Run Development

```bash
# Start both server and client concurrently
npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Docs:** http://localhost:5000/api-docs

---

## Project Structure

```
warehouse-management/
├── package.json              # Root scripts (dev, install:all, seed)
├── server/
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── server.js         # Express app entry point
│       ├── config/
│       │   ├── database.js   # MongoDB connection
│       │   ├── socket.js     # Socket.io setup & emitters
│       │   └── redis.js      # Redis client & cache helpers
│       ├── models/
│       │   ├── User.js
│       │   ├── Product.js
│       │   ├── Order.js
│       │   ├── Warehouse.js
│       │   └── Notification.js
│       ├── middleware/
│       │   ├── auth.js       # JWT protect + role authorize
│       │   ├── errorHandler.js
│       │   └── validators.js # express-validator chains
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── product.routes.js
│       │   ├── order.routes.js
│       │   ├── warehouse.routes.js
│       │   ├── notification.routes.js
│       │   └── dashboard.routes.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── product.controller.js
│       │   ├── order.controller.js
│       │   ├── warehouse.controller.js
│       │   ├── notification.controller.js
│       │   └── dashboard.controller.js
│       └── seeders/
│           └── seed.js
└── client/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.js
        ├── theme.js
        ├── services/
        │   ├── api.js        # Axios instance
        │   └── socket.js     # Socket.io client
        ├── store/
        │   ├── index.js
        │   └── slices/
        │       ├── authSlice.js
        │       ├── productSlice.js
        │       ├── orderSlice.js
        │       ├── warehouseSlice.js
        │       ├── notificationSlice.js
        │       └── dashboardSlice.js
        ├── components/
        │   ├── Auth/
        │   │   └── ProtectedRoute.js
        │   └── Layout/
        │       ├── Layout.js
        │       ├── Sidebar.js
        │       └── Topbar.js
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── Dashboard.js
            ├── Products.js
            ├── ProductForm.js
            ├── Orders.js
            ├── OrderForm.js
            ├── OrderDetail.js
            ├── Warehouses.js
            ├── WarehouseDetail.js
            ├── Inventory.js
            ├── Reports.js
            ├── Notifications.js
            └── Users.js
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Get profile | Authenticated |
| PUT | `/api/auth/me` | Update profile | Authenticated |
| GET | `/api/auth/users` | List all users | Admin |
| PUT | `/api/auth/users/:id/role` | Update user role | Admin |
| DELETE | `/api/auth/users/:id` | Delete user | Admin |

### Products
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | List products | Authenticated |
| GET | `/api/products/:id` | Get product | Authenticated |
| POST | `/api/products` | Create product | Admin/Manager/Staff |
| PUT | `/api/products/:id` | Update product | Admin/Manager/Staff |
| DELETE | `/api/products/:id` | Delete product | Admin/Manager |
| PATCH | `/api/products/:id/stock` | Update stock | Admin/Manager/Staff |
| GET | `/api/products/low-stock` | Low stock items | Admin/Manager/Staff |
| GET | `/api/products/search` | Search products | Authenticated |

### Orders
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/orders` | List orders | Admin/Manager/Staff |
| GET | `/api/orders/my-orders` | My orders | Customer |
| GET | `/api/orders/:id` | Get order | Authenticated |
| POST | `/api/orders` | Create order | Authenticated |
| PATCH | `/api/orders/:id/status` | Update status | Admin/Manager/Staff |
| DELETE | `/api/orders/:id` | Delete order | Admin |
| GET | `/api/orders/stats` | Order statistics | Admin/Manager |

### Warehouses
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/warehouses` | List warehouses | Authenticated |
| GET | `/api/warehouses/:id` | Get warehouse | Authenticated |
| POST | `/api/warehouses` | Create warehouse | Admin |
| PUT | `/api/warehouses/:id` | Update warehouse | Admin/Manager |
| DELETE | `/api/warehouses/:id` | Delete warehouse | Admin |
| GET | `/api/warehouses/:id/inventory` | Warehouse inventory | Authenticated |
| GET | `/api/warehouses/:id/stats` | Warehouse stats | Authenticated |

### Notifications
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/notifications` | List notifications | Authenticated |
| GET | `/api/notifications/unread-count` | Unread count | Authenticated |
| PATCH | `/api/notifications/:id/read` | Mark as read | Authenticated |
| PATCH | `/api/notifications/read-all` | Mark all read | Authenticated |
| DELETE | `/api/notifications/:id` | Delete | Authenticated |

### Dashboard
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/dashboard` | Dashboard stats | Authenticated |

---

## Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `inventoryUpdate` | Server → Client | Real-time stock changes |
| `orderUpdate` | Server → Client | Order status changes |
| `notification` | Server → Client | New notifications |
| `lowStockAlert` | Server → Client | Low stock warnings |

---

## User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full access: manage all users, products, orders, warehouses |
| **Manager** | Manage products, orders, view reports, manage assigned warehouse |
| **Staff** | View/update products & orders within assigned warehouse |
| **Customer** | Place orders, view own orders and available products |

---

## License

MIT
