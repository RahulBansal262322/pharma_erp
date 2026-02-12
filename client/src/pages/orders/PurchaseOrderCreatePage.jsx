import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createPurchaseOrder } from '../../api/ordersApi'
import { getSuppliers } from '../../api/suppliersApi'
import { getProducts } from '../../api/productsApi'
import { getWarehouses } from '../../api/inventoryApi'
import PageHeader from '../../components/common/PageHeader'
import toast from 'react-hot-toast'

export default function PurchaseOrderCreatePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [supplierId, setSupplierId] = useState('')
  const [receivingWarehouseId, setReceivingWarehouseId] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ product_id: '', quantity_ordered: 1, unit_price: '' }])

  const { data: suppliers } = useQuery({ queryKey: ['suppliers-all'], queryFn: () => getSuppliers({ limit: 100 }).then((r) => r.data.data) })
  const { data: products } = useQuery({ queryKey: ['products-all'], queryFn: () => getProducts({ limit: 100 }).then((r) => r.data.data) })
  const { data: warehouses } = useQuery({ queryKey: ['warehouses'], queryFn: () => getWarehouses().then((r) => r.data.data) })

  const mutation = useMutation({
    mutationFn: createPurchaseOrder,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] })
      toast.success('Purchase order created!')
      navigate(`/purchase-orders/${res.data.data.id}`)
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const addItem = () => setItems([...items, { product_id: '', quantity_ordered: 1, unit_price: '' }])
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx))
  const updateItem = (idx, field, value) => {
    const updated = [...items]
    updated[idx][field] = value
    if (field === 'product_id' && products) {
      const prod = products.find((p) => p.id === value)
      if (prod) updated[idx].unit_price = prod.purchase_price
    }
    setItems(updated)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate({
      supplierId,
      receivingWarehouseId: receivingWarehouseId || undefined,
      notes,
      items: items.filter((i) => i.product_id).map((i) => ({
        product_id: i.product_id,
        quantity_ordered: parseInt(i.quantity_ordered),
        unit_price: parseFloat(i.unit_price),
      })),
    })
  }

  return (
    <div>
      <PageHeader title="New Purchase Order" backTo="/purchase-orders" />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Supplier *</label>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required className="w-full px-3 py-2 border rounded-lg outline-none">
                <option value="">Select supplier</option>
                {suppliers?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Receiving Warehouse</label>
              <select value={receivingWarehouseId} onChange={(e) => setReceivingWarehouseId(e.target.value)} className="w-full px-3 py-2 border rounded-lg outline-none">
                <option value="">Select warehouse</option>
                {warehouses?.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select></div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-semibold">Line Items</h3>
            <button type="button" onClick={addItem} className="text-sm text-emerald-600 font-medium">+ Add Item</button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-3 mb-3 items-end">
              <div className="flex-1"><select value={item.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm outline-none">
                <option value="">Select product</option>
                {products?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </select></div>
              <div className="w-24"><input type="number" min="1" value={item.quantity_ordered} onChange={(e) => updateItem(idx, 'quantity_ordered', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm outline-none" placeholder="Qty" /></div>
              <div className="w-28"><input type="number" step="0.01" value={item.unit_price} onChange={(e) => updateItem(idx, 'unit_price', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm outline-none" placeholder="Price" /></div>
              {items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="text-red-500 text-sm pb-1">Remove</button>}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{mutation.isPending ? 'Creating...' : 'Create PO'}</button>
          <button type="button" onClick={() => navigate('/purchase-orders')} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  )
}
