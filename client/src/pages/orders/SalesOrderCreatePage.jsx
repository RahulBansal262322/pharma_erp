import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createSalesOrder } from '../../api/ordersApi'
import { getCustomers } from '../../api/customersApi'
import { getProducts } from '../../api/productsApi'
import { getWarehouses } from '../../api/inventoryApi'
import PageHeader from '../../components/common/PageHeader'
import toast from 'react-hot-toast'

export default function SalesOrderCreatePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [customerId, setCustomerId] = useState('')
  const [warehouseId, setWarehouseId] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ product_id: '', quantity: 1, unit_price: '', discount_percent: 0 }])

  const { data: customers } = useQuery({ queryKey: ['customers-all'], queryFn: () => getCustomers({ limit: 100 }).then((r) => r.data.data) })
  const { data: products } = useQuery({ queryKey: ['products-all'], queryFn: () => getProducts({ limit: 100 }).then((r) => r.data.data) })
  const { data: warehouses } = useQuery({ queryKey: ['warehouses'], queryFn: () => getWarehouses().then((r) => r.data.data) })

  const mutation = useMutation({
    mutationFn: createSalesOrder,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] })
      toast.success('Sales order created!')
      navigate(`/sales-orders/${res.data.data.id}`)
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const addItem = () => setItems([...items, { product_id: '', quantity: 1, unit_price: '', discount_percent: 0 }])
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx))

  const updateItem = (idx, field, value) => {
    const updated = [...items]
    updated[idx][field] = value
    if (field === 'product_id' && products) {
      const prod = products.find((p) => p.id === value)
      if (prod) updated[idx].unit_price = prod.selling_price
    }
    setItems(updated)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate({
      customerId,
      warehouseId: warehouseId || undefined,
      notes,
      items: items.filter((i) => i.product_id).map((i) => ({
        product_id: i.product_id,
        quantity: parseInt(i.quantity),
        unit_price: parseFloat(i.unit_price),
        discount_percent: parseFloat(i.discount_percent) || 0,
      })),
    })
  }

  const total = items.reduce((sum, i) => {
    const price = parseFloat(i.unit_price) || 0
    const qty = parseInt(i.quantity) || 0
    const disc = parseFloat(i.discount_percent) || 0
    return sum + (price * qty * (1 - disc / 100))
  }, 0)

  return (
    <div>
      <PageHeader title="New Sales Order" backTo="/sales-orders" />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Order Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="">Select customer</option>
                {customers?.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.type})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse</label>
              <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="">Select warehouse</option>
                {warehouses?.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Line Items</h3>
            <button type="button" onClick={addItem} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">+ Add Item</button>
          </div>
          <table className="min-w-full">
            <thead><tr className="text-left text-xs text-gray-500 uppercase">
              <th className="pb-2">Product</th><th className="pb-2">Qty</th><th className="pb-2">Price</th><th className="pb-2">Disc %</th><th className="pb-2">Line Total</th><th></th>
            </tr></thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} className="border-t">
                  <td className="py-2 pr-2">
                    <select value={item.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm outline-none">
                      <option value="">Select product</option>
                      {products?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                    </select>
                  </td>
                  <td className="py-2 pr-2"><input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} className="w-20 px-2 py-1.5 border rounded text-sm outline-none" /></td>
                  <td className="py-2 pr-2"><input type="number" step="0.01" value={item.unit_price} onChange={(e) => updateItem(idx, 'unit_price', e.target.value)} className="w-24 px-2 py-1.5 border rounded text-sm outline-none" /></td>
                  <td className="py-2 pr-2"><input type="number" step="0.01" value={item.discount_percent} onChange={(e) => updateItem(idx, 'discount_percent', e.target.value)} className="w-20 px-2 py-1.5 border rounded text-sm outline-none" /></td>
                  <td className="py-2 pr-2 text-sm font-medium">${((parseFloat(item.unit_price) || 0) * (parseInt(item.quantity) || 0) * (1 - (parseFloat(item.discount_percent) || 0) / 100)).toFixed(2)}</td>
                  <td className="py-2">{items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-right text-lg font-bold">Total: ${total.toFixed(2)}</div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{mutation.isPending ? 'Creating...' : 'Create Order'}</button>
          <button type="button" onClick={() => navigate('/sales-orders')} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  )
}
