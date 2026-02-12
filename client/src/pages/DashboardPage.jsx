import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getDashboardSummary, getRevenueChart, getRecentOrders, getExpiryAlerts, getLowStockAlerts } from '../api/dashboardApi'
import { useAuth } from '../contexts/AuthContext'
import StatusBadge from '../components/common/StatusBadge'
import LoadingSpinner from '../components/common/LoadingSpinner'
import dayjs from 'dayjs'

function MetricCard({ title, value, icon, color = 'emerald' }) {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
  }
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => getDashboardSummary().then((r) => r.data.data),
  })

  const { data: revenueData } = useQuery({
    queryKey: ['dashboard-revenue'],
    queryFn: () => getRevenueChart().then((r) => r.data.data),
  })

  const { data: recentOrders } = useQuery({
    queryKey: ['dashboard-recent-orders'],
    queryFn: () => getRecentOrders().then((r) => r.data.data),
  })

  const { data: expiryAlerts } = useQuery({
    queryKey: ['dashboard-expiry-alerts'],
    queryFn: () => getExpiryAlerts().then((r) => r.data.data),
  })

  const { data: lowStockAlerts } = useQuery({
    queryKey: ['dashboard-low-stock'],
    queryFn: () => getLowStockAlerts().then((r) => r.data.data),
  })

  if (loadingSummary) return <LoadingSpinner size="lg" />

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
        <p className="text-gray-500 mt-1">{user?.tenantName} Dashboard</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard title="Revenue This Month" value={`$${(summary?.revenueThisMonth || 0).toLocaleString()}`} icon="💰" color="emerald" />
        <MetricCard title="Pending Orders" value={summary?.pendingOrders || 0} icon="📋" color="blue" />
        <MetricCard title="Low Stock Alerts" value={summary?.lowStockCount || 0} icon="📦" color="orange" />
        <MetricCard title="Expiring Soon" value={summary?.expiringSoon || 0} icon="⏰" color="red" />
      </div>

      {/* Charts and Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue (Last 6 Months)</h3>
          {revenueData && revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-12">No revenue data yet</p>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
            <button onClick={() => navigate('/sales-orders')} className="text-sm text-emerald-600 hover:text-emerald-700">View all</button>
          </div>
          {recentOrders && recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{order.order_number}</p>
                    <p className="text-xs text-gray-500">{order.Customer?.name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">${parseFloat(order.total_amount).toLocaleString()}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No orders yet</p>
          )}
        </div>
      </div>

      {/* Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiry Alerts */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Expiry Alerts (30 days)</h3>
          {expiryAlerts && expiryAlerts.length > 0 ? (
            <div className="space-y-2">
              {expiryAlerts.slice(0, 5).map((batch) => (
                <div key={batch.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{batch.Product?.name}</p>
                    <p className="text-xs text-gray-500">Batch: {batch.batch_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-red-600">{dayjs(batch.expiry_date).format('MMM D, YYYY')}</p>
                    <p className="text-xs text-gray-500">Qty: {batch.quantity_available}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No expiry alerts</p>
          )}
        </div>

        {/* Low Stock */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Low Stock Alerts</h3>
          {lowStockAlerts && lowStockAlerts.length > 0 ? (
            <div className="space-y-2">
              {lowStockAlerts.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{product.name}</p>
                    <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-orange-600">{product.totalAvailable} available</p>
                    <p className="text-xs text-gray-500">Reorder at: {product.reorder_level}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">All stock levels healthy</p>
          )}
        </div>
      </div>
    </div>
  )
}
