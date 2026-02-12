import api from './axiosInstance'

export const getDashboardSummary = () => api.get('/dashboard/summary')
export const getRevenueChart = () => api.get('/dashboard/revenue-chart')
export const getTopProducts = () => api.get('/dashboard/top-products')
export const getTopCustomers = () => api.get('/dashboard/top-customers')
export const getExpiryAlerts = (days = 30) => api.get('/dashboard/expiry-alerts', { params: { days } })
export const getLowStockAlerts = () => api.get('/dashboard/low-stock-alerts')
export const getRecentOrders = () => api.get('/dashboard/recent-orders')
export const getPendingApprovals = () => api.get('/dashboard/pending-approvals')
