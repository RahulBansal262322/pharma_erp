import api from './axiosInstance'

export const getProducts = (params) => api.get('/products', { params })
export const getProduct = (id) => api.get(`/products/${id}`)
export const createProduct = (data) => api.post('/products', data)
export const updateProduct = (id, data) => api.put(`/products/${id}`, data)
export const deleteProduct = (id) => api.delete(`/products/${id}`)
export const getProductBatches = (id) => api.get(`/products/${id}/batches`)
export const createProductBatch = (id, data) => api.post(`/products/${id}/batches`, data)
export const getCategories = () => api.get('/categories')
export const createCategory = (data) => api.post('/categories', data)
