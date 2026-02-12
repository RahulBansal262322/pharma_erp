import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getPurchaseOrder, submitPurchaseOrder, approvePurchaseOrder, markPurchaseOrderOrdered, cancelPurchaseOrder } from '../../api/ordersApi'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

export default function PurchaseOrderDetailPage() {
  const { id } = useParams()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()

  const { data: order, isLoading } = useQuery({
    queryKey: ['purchase-order', id],
    queryFn: () => getPurchaseOrder(id).then((r) => r.data.data),
  })

  const makeAction = (fn, msg) => useMutation({
    mutationFn: () => fn(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['purchase-order', id] }); toast.success(msg) },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Action failed'),
  })

  const submitMut = makeAction(submitPurchaseOrder, 'Submitted for approval')
  const approveMut = makeAction(approvePurchaseOrder, 'Approved')
  const orderMut = makeAction(markPurchaseOrderOrdered, 'Marked as ordered')
  const cancelMut = makeAction(cancelPurchaseOrder, 'Cancelled')

  if (isLoading) return <LoadingSpinner size="lg" />
  if (!order) return <p>Purchase order not found</p>

  return (
    <div>
      <PageHeader title={`Purchase Order ${order.order_number}`} backTo="/purchase-orders"
        actions={<StatusBadge status={order.status} />} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Order Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Supplier:</span> <span className="font-medium ml-2">{order.Supplier?.name}</span></div>
            <div><span className="text-gray-500">Order Date:</span> <span className="font-medium ml-2">{dayjs(order.order_date).format('MMM D, YYYY')}</span></div>
            <div><span className="text-gray-500">Warehouse:</span> <span className="font-medium ml-2">{order.receivingWarehouse?.name || '-'}</span></div>
            <div><span className="text-gray-500">Created By:</span> <span className="font-medium ml-2">{order.creator?.first_name} {order.creator?.last_name}</span></div>
            {order.expected_delivery_date && <div><span className="text-gray-500">Expected:</span> <span className="font-medium ml-2">{dayjs(order.expected_delivery_date).format('MMM D, YYYY')}</span></div>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Actions</h3>
          <div className="space-y-3">
            {order.status === 'draft' && hasRole('admin', 'manager') && (
              <button onClick={() => submitMut.mutate()} disabled={submitMut.isPending} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50">Submit for Approval</button>
            )}
            {order.status === 'pending_approval' && hasRole('admin') && (
              <button onClick={() => approveMut.mutate()} disabled={approveMut.isPending} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50">Approve</button>
            )}
            {order.status === 'approved' && hasRole('admin', 'manager') && (
              <button onClick={() => orderMut.mutate()} disabled={orderMut.isPending} className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium disabled:opacity-50">Mark as Ordered</button>
            )}
            {!['received', 'cancelled'].includes(order.status) && hasRole('admin') && (
              <button onClick={() => { if (confirm('Cancel this PO?')) cancelMut.mutate() }} className="w-full bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 text-sm font-medium border border-red-200">Cancel</button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Line Items</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ordered</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Received</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-200">
            {order.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm">{item.Product?.name} <span className="text-gray-400">({item.Product?.sku})</span></td>
                <td className="px-4 py-3 text-sm text-right">{item.quantity_ordered}</td>
                <td className="px-4 py-3 text-sm text-right">{item.quantity_received}</td>
                <td className="px-4 py-3 text-sm text-right">${parseFloat(item.unit_price).toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-right font-medium">${parseFloat(item.line_total).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr><td colSpan={4} className="px-4 py-3 text-right text-sm font-bold">Total</td>
              <td className="px-4 py-3 text-right text-sm font-bold text-emerald-600">${parseFloat(order.total_amount).toFixed(2)}</td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
