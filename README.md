# PharmaERP - Pharmaceutical Distributor ERP System

A full-stack, multi-tenant SaaS ERP system built for pharmaceutical distributors to manage orders, inventory, customers, suppliers, billing, and invoicing.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS v4, TanStack Query, React Router |
| **Backend** | Node.js, Express.js, Sequelize ORM |
| **Database** | PostgreSQL 16 |
| **Authentication** | JWT (Access + Refresh Tokens) |
| **Forms** | react-hook-form + Zod validation |
| **Charts** | Recharts |

## Features

### Core Modules

- **Order Management** - Sales orders & purchase orders with full status workflow (draft, pending approval, approved, processing, dispatched, delivered)
- **Inventory & Warehouse** - Real-time stock tracking, batch/expiry management, stock adjustments, inter-warehouse transfers
- **Customer & Supplier Management** - Contact management, credit limits, outstanding balances
- **Billing & Invoicing** - Invoice generation from orders, payment recording, credit notes

### Platform Features

- **Multi-Tenant SaaS** - Shared database with tenant isolation via `tenant_id` on every table
- **Role-Based Access Control** - 4 roles: Admin, Manager, Sales Rep, Warehouse Staff
- **Dashboard & Analytics** - Revenue charts, top products, top customers, low stock & expiry alerts
- **Pharma Compliance** - Batch number tracking, expiry date management
- **Audit Logging** - Track all critical actions per tenant

## Project Structure

```
pharma-erp/
├── package.json                # Root monorepo config (npm workspaces)
├── .env.example                # Environment variables template
├── docker-compose.yml          # PostgreSQL + pgAdmin containers
│
├── server/                     # Backend API
│   └── src/
│       ├── config/             # Database & environment config
│       ├── middleware/         # Auth, RBAC, validation, error handling
│       ├── models/            # 20 Sequelize models
│       ├── migrations/        # Database schema migrations
│       ├── services/          # Business logic layer
│       ├── controllers/       # Request handlers
│       ├── routes/            # API endpoint definitions
│       ├── utils/             # Helpers (pagination, order numbers)
│       ├── validators/        # Joi validation schemas
│       ├── app.js             # Express app setup
│       └── index.js           # Server entry point
│
├── client/                     # Frontend SPA
│   └── src/
│       ├── api/               # Axios API layer (9 modules)
│       ├── contexts/          # Auth context (global state)
│       ├── components/
│       │   ├── layout/        # Sidebar, Header, AppLayout
│       │   ├── common/        # DataTable, Modal, StatusBadge, etc.
│       │   └── auth/          # ProtectedRoute
│       ├── pages/             # 20 page components
│       ├── App.jsx            # Route configuration
│       └── main.jsx           # App entry with providers
```

## Database Schema

20 tables organized into logical groups:

| Group | Tables |
|---|---|
| **Core** | `tenants`, `users`, `audit_logs` |
| **Products** | `categories`, `products`, `product_batches` |
| **Partners** | `customers`, `suppliers` |
| **Warehouse** | `warehouses`, `warehouse_locations` |
| **Inventory** | `inventory_stock`, `stock_movements` |
| **Sales** | `sales_orders`, `sales_order_items` |
| **Purchasing** | `purchase_orders`, `purchase_order_items` |
| **Billing** | `invoices`, `invoice_items`, `payments`, `credit_notes` |

## Getting Started

### Prerequisites

- **Node.js** v18+
- **PostgreSQL** 16
- **npm** v9+

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/pharma-erp.git
cd pharma-erp
```

### 2. Install Dependencies

```bash
npm install
```

This installs dependencies for both `server/` and `client/` workspaces.

### 3. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL=postgresql://pharma_user:pharma_pass@localhost:5432/pharma_erp
JWT_SECRET=your-jwt-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
PORT=3000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Set Up the Database

```bash
# Create the database
psql -U postgres -h localhost -c "CREATE DATABASE pharma_erp;"

# Create the app user
psql -U postgres -h localhost -c "CREATE USER pharma_user WITH PASSWORD 'pharma_pass'; GRANT ALL PRIVILEGES ON DATABASE pharma_erp TO pharma_user; ALTER USER pharma_user CREATEDB;"

# Grant schema permissions (PostgreSQL 15+)
psql -U postgres -h localhost -d pharma_erp -c "GRANT ALL ON SCHEMA public TO pharma_user;"
```

### 5. Run Migrations

```bash
cd server
npx sequelize-cli db:migrate
```

### 6. Start Development Servers

```bash
# From the root directory
npm run dev
```

This starts both servers concurrently:
- **Backend API**: http://localhost:3000
- **Frontend App**: http://localhost:5173

### 7. Register Your First Account

1. Open http://localhost:5173
2. Click **Register**
3. Enter your company name, name, email, and password
4. This auto-creates your tenant with a default warehouse and 7 product categories

## API Endpoints

All endpoints are prefixed with `/api/v1`

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | POST | `/auth/register` | Register new tenant + admin |
| | POST | `/auth/login` | Login & get JWT tokens |
| | POST | `/auth/refresh` | Refresh access token |
| **Products** | GET | `/products` | List products (paginated) |
| | POST | `/products` | Create product |
| | GET | `/products/:id` | Get product details + batches |
| | PUT | `/products/:id` | Update product |
| | DELETE | `/products/:id` | Soft delete product |
| **Categories** | GET | `/categories` | List categories |
| | POST | `/categories` | Create category |
| **Customers** | GET | `/customers` | List customers |
| | POST | `/customers` | Create customer |
| | GET | `/customers/:id` | Customer details + orders |
| **Suppliers** | GET | `/suppliers` | List suppliers |
| | POST | `/suppliers` | Create supplier |
| **Sales Orders** | GET | `/sales-orders` | List sales orders |
| | POST | `/sales-orders` | Create sales order |
| | GET | `/sales-orders/:id` | Order details + items |
| | PATCH | `/sales-orders/:id/status` | Update order status |
| **Purchase Orders** | GET | `/purchase-orders` | List purchase orders |
| | POST | `/purchase-orders` | Create purchase order |
| | GET | `/purchase-orders/:id` | Order details + items |
| | PATCH | `/purchase-orders/:id/status` | Update order status |
| | POST | `/purchase-orders/:id/receive` | Receive goods |
| **Inventory** | GET | `/inventory` | List stock levels |
| | POST | `/inventory/adjust` | Adjust stock quantity |
| | POST | `/inventory/transfer` | Transfer between warehouses |
| **Invoices** | GET | `/invoices` | List invoices |
| | POST | `/invoices` | Create invoice |
| | POST | `/invoices/from-order/:orderId` | Auto-generate from sales order |
| | GET | `/invoices/:id` | Invoice details + payments |
| **Payments** | GET | `/payments` | List payments |
| | POST | `/payments` | Record payment |
| **Dashboard** | GET | `/dashboard/summary` | Key metrics |
| | GET | `/dashboard/revenue` | Revenue chart data |
| | GET | `/dashboard/top-products` | Top selling products |
| | GET | `/dashboard/top-customers` | Top customers by revenue |

## Role-Based Access

| Role | Permissions |
|---|---|
| **Admin** | Full access + user management + settings |
| **Manager** | Approve orders, manage products, view reports |
| **Sales Rep** | Create sales orders, manage customers |
| **Warehouse Staff** | Manage inventory, receive goods |

## Order Workflows

### Sales Order
```
Draft → Pending Approval → Approved → Processing → Dispatched → Delivered
                              ↓                         ↓
                           Cancel                     Cancel
```
- **Approved**: Inventory is reserved
- **Dispatched**: Reserved stock is decremented
- **Cancelled**: Reserved stock is released

### Purchase Order
```
Draft → Pending Approval → Approved → Ordered → Partially Received → Received
                              ↓
                           Cancel
```

## Inventory System

Uses a **dual-table pattern** for reliability:

- `inventory_stock` - Mutable current state (fast reads for stock levels)
- `stock_movements` - Append-only ledger (complete audit trail)

Every stock change creates a movement record with type: `purchase_receive`, `sale_dispatch`, `adjustment`, `transfer_in`, `transfer_out`, `return`, `damage`.

## Docker Setup (Optional)

If you prefer Docker for PostgreSQL:

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL 16** on port 5432
- **pgAdmin** on port 5050 (admin@pharma.com / admin123)

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | Access token signing secret | - |
| `JWT_REFRESH_SECRET` | Refresh token signing secret | - |
| `JWT_EXPIRES_IN` | Access token expiry | `1h` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `PORT` | Backend server port | `3000` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |
| `NODE_ENV` | Environment mode | `development` |

## Scripts

```bash
# Root level
npm run dev         # Start both servers concurrently
npm run server      # Start backend only
npm run client      # Start frontend only

# Server
cd server
npx sequelize-cli db:migrate        # Run migrations
npx sequelize-cli db:migrate:undo   # Rollback last migration

# Client
cd client
npm run build       # Production build
npm run preview     # Preview production build
```

## License

MIT
