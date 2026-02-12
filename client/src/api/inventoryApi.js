import api from './axiosInstance'

export const getInventory = (params) => api.get('/inventory', { params })
export const getLowStock = () => api.get('/inventory/low-stock')
export const getExpiring = (days = 30) => api.get('/inventory/expiring', { params: { days } })
export const adjustStock = (data) => api.post('/inventory/adjust', data)
export const transferStock = (data) => api.post('/inventory/transfer', data)
export const getMovements = (params) => api.get('/inventory/movements', { params })

export const getWarehouses = () => api.get('/warehouses')
export const createWarehouse = (data) => api.post('/warehouses', data)
export const getWarehouseLocations = (id) => api.get(`/warehouses/${id}/locations`)
export const createWarehouseLocation = (id, data) => api.post(`/warehouses/${id}/locations`, data)
