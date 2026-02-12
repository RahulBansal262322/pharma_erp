import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getInventory, getWarehouses } from '../../api/inventoryApi'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import dayjs from 'dayjs'

export default function InventoryListPage() {
  const [warehouseId, setWarehouseId] = useState('')

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => getWarehouses().then((r) => r.data.data),
  })

  const { data: stock, isLoading } = useQuery({
    queryKey: ['inventory', warehouseId],
    queryFn: () => getInventory({ ...(warehouseId && { warehouse_id: warehouseId }) }).then((r) => r.data.data),
  })

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Current stock levels across warehouses" />

      <div className="mb-4">
        <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
          <option value="">All Warehouses</option>
          {warehouses?.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
        </select>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50"><tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Warehouse</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">On Hand</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Reserved</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Available</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiry</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-200">
              {stock && stock.length > 0 ? stock.map((s) => {
                const isExpiring = s.ProductBatch && dayjs(s.ProductBatch.expiry_date).isBefore(dayjs().add(30, 'day'))
                return (
                  <tr key={s.id}>
                    <td className="px-4 py-3 text-sm">{s.Product?.name} <span className="text-gray-400">({s.Product?.sku})</span></td>
                    <td className="px-4 py-3 text-sm">{s.ProductBatch?.batch_number || '-'}</td>
                    <td className="px-4 py-3 text-sm">{s.Warehouse?.name}</td>
                    <td className="px-4 py-3 text-sm">{s.WarehouseLocation?.label || '-'}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{s.quantity_on_hand}</td>
                    <td className="px-4 py-3 text-sm text-right text-orange-600">{s.quantity_reserved}</td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-emerald-600">{s.quantity_on_hand - s.quantity_reserved}</td>
                    <td className="px-4 py-3 text-sm">
                      {s.ProductBatch?.expiry_date ? (
                        <span className={isExpiring ? 'text-red-600 font-medium' : ''}>
                          {dayjs(s.ProductBatch.expiry_date).format('MMM D, YYYY')}
                        </span>
                      ) : '-'}
                    </td>
                  </tr>
                )
              }) : (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-500">No inventory records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
