import api from './axiosInstance'

export const getCustomers = (params) => api.get('/customers', { params })
export const getCustomer = (id) => api.get(`/customers/${id}`)
export const createCustomer = (data) => api.post('/customers', data)
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data)
export const deleteCustomer = (id) => api.delete(`/customers/${id}`)
export const getCustomerOrders = (id, params) => api.get(`/customers/${id}/orders`, { params })
export const getCustomerInvoices = (id, params) => api.get(`/customers/${id}/invoices`, { params })
