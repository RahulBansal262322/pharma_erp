import api from './axiosInstance'

// Sales Orders
export const getSalesOrders = (params) => api.get('/sales-orders', { params })
export const getSalesOrder = (id) => api.get(`/sales-orders/${id}`)
export const createSalesOrder = (data) => api.post('/sales-orders', data)
export const updateSalesOrder = (id, data) => api.put(`/sales-orders/${id}`, data)
export const submitSalesOrder = (id) => api.patch(`/sales-orders/${id}/submit`)
export const approveSalesOrder = (id) => api.patch(`/sales-orders/${id}/approve`)
export const processSalesOrder = (id) => api.patch(`/sales-orders/${id}/process`)
export const dispatchSalesOrder = (id) => api.patch(`/sales-orders/${id}/dispatch`)
export const deliverSalesOrder = (id) => api.patch(`/sales-orders/${id}/deliver`)
export const cancelSalesOrder = (id) => api.patch(`/sales-orders/${id}/cancel`)

// Purchase Orders
export const getPurchaseOrders = (params) => api.get('/purchase-orders', { params })
export const getPurchaseOrder = (id) => api.get(`/purchase-orders/${id}`)
export const createPurchaseOrder = (data) => api.post('/purchase-orders', data)
export const submitPurchaseOrder = (id) => api.patch(`/purchase-orders/${id}/submit`)
export const approvePurchaseOrder = (id) => api.patch(`/purchase-orders/${id}/approve`)
export const markPurchaseOrderOrdered = (id) => api.patch(`/purchase-orders/${id}/mark-ordered`)
export const receivePurchaseOrder = (id, data) => api.post(`/purchase-orders/${id}/receive`, data)
export const cancelPurchaseOrder = (id) => api.patch(`/purchase-orders/${id}/cancel`)
