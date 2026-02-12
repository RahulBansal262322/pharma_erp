import api from './axiosInstance'

export const getInvoices = (params) => api.get('/invoices', { params })
export const getInvoice = (id) => api.get(`/invoices/${id}`)
export const createInvoice = (data) => api.post('/invoices', data)
export const createInvoiceFromOrder = (orderId) => api.post(`/invoices/from-order/${orderId}`)
export const updateInvoice = (id, data) => api.put(`/invoices/${id}`, data)
export const sendInvoice = (id) => api.patch(`/invoices/${id}/send`)
export const cancelInvoice = (id) => api.patch(`/invoices/${id}/cancel`)

export const getPayments = (params) => api.get('/payments', { params })
export const getPayment = (id) => api.get(`/payments/${id}`)
export const recordPayment = (data) => api.post('/payments', data)
