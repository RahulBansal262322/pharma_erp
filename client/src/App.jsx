import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProductListPage from './pages/products/ProductListPage'
import ProductCreatePage from './pages/products/ProductCreatePage'
import ProductDetailPage from './pages/products/ProductDetailPage'
import CustomerListPage from './pages/customers/CustomerListPage'
import CustomerDetailPage from './pages/customers/CustomerDetailPage'
import SupplierListPage from './pages/suppliers/SupplierListPage'
import SalesOrderListPage from './pages/orders/SalesOrderListPage'
import SalesOrderCreatePage from './pages/orders/SalesOrderCreatePage'
import SalesOrderDetailPage from './pages/orders/SalesOrderDetailPage'
import PurchaseOrderListPage from './pages/orders/PurchaseOrderListPage'
import PurchaseOrderCreatePage from './pages/orders/PurchaseOrderCreatePage'
import PurchaseOrderDetailPage from './pages/orders/PurchaseOrderDetailPage'
import InventoryListPage from './pages/inventory/InventoryListPage'
import InvoiceListPage from './pages/invoices/InvoiceListPage'
import InvoiceDetailPage from './pages/invoices/InvoiceDetailPage'
import PaymentListPage from './pages/payments/PaymentListPage'
import SettingsPage from './pages/settings/SettingsPage'

function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />

      {/* Protected routes with layout */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />

        {/* Products */}
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductCreatePage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />

        {/* Inventory */}
        <Route path="/inventory" element={<InventoryListPage />} />

        {/* Customers */}
        <Route path="/customers" element={<CustomerListPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />

        {/* Suppliers */}
        <Route path="/suppliers" element={<SupplierListPage />} />

        {/* Sales Orders */}
        <Route path="/sales-orders" element={<SalesOrderListPage />} />
        <Route path="/sales-orders/new" element={<SalesOrderCreatePage />} />
        <Route path="/sales-orders/:id" element={<SalesOrderDetailPage />} />

        {/* Purchase Orders */}
        <Route path="/purchase-orders" element={<PurchaseOrderListPage />} />
        <Route path="/purchase-orders/new" element={<PurchaseOrderCreatePage />} />
        <Route path="/purchase-orders/:id" element={<PurchaseOrderDetailPage />} />

        {/* Invoices */}
        <Route path="/invoices" element={<InvoiceListPage />} />
        <Route path="/invoices/:id" element={<InvoiceDetailPage />} />

        {/* Payments */}
        <Route path="/payments" element={<PaymentListPage />} />

        {/* Settings */}
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
