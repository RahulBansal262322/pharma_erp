import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getSalesOrder, submitSalesOrder, approveSalesOrder, processSalesOrder, dispatchSalesOrder, deliverSalesOrder, cancelSalesOrder } from '../../api/ordersApi'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

const statusSteps = ['draft', 'pending_approval', 'approved', 'processing', 'dispatched', 'delivered']

export default function SalesOrderDetailPage() {
  const { id } = useParams()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()

  const { data: order, isLoading } = useQuery({
    queryKey: ['sales-order', id],
    queryFn: () => getSalesOrder(id).then((r) => r.data.data),
  })

  const createAction = (fn, msg) => ({
    mutationFn: () => fn(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sales-order', id] }); toast.success(msg) },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Action failed'),
  })

  const submitMut = useMutation(createAction(submitSalesOrder, 'Order submitted for approval'))
  const approveMut = useMutation(createAction(approveSalesOrder, 'Order approved'))
  const processMut = useMutation(createAction(processSalesOrder, 'Order processing started'))
  const dispatchMut = useMutation(createAction(dispatchSalesOrder, 'Order dispatched'))
  const deliverMut = useMutation(createAction(deliverSalesOrder, 'Order delivered'))
  const cancelMut = useMutation(createAction(cancelSalesOrder, 'Order cancelled'))

  if (isLoading) return <LoadingSpinner size="lg" />
  if (!order) return <p>Order not found</p>

  const currentStep = statusSteps.indexOf(order.status)

  return (
    <div>
      <PageHeader title={`Sales Order ${order.order_number}`} backTo="/sales-orders"
        actions={<StatusBadge status={order.status} />}
      />

      {/* Status Timeline */}
      {order.status !== 'cancelled' && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            {statusSteps.map((step, idx) => (
              <div key={step} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${idx <= currentStep ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
                <span className={`ml-2 text-xs capitalize ${idx <= currentStep ? 'text-emerald-700 font-medium' : 'text-gray-400'}`}>
                  {step.replace(/_/g, ' ')}
                </span>
                {idx < statusSteps.length - 1 && <div className={`flex-1 h-0.5 mx-3 ${idx < currentStep ? 'bg-emerald-500' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Order Info */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Order Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Customer:</span> <span className="font-medium ml-2">{order.Customer?.name}</span></div>
            <div><span className="text-gray-500">Type:</span> <span className="font-medium ml-2 capitalize">{order.Customer?.type}</span></div>
            <div><span className="text-gray-500">Order Date:</span> <span className="font-medium ml-2">{dayjs(order.order_date).format('MMM D, YYYY')}</span></div>
            <div><span className="text-gray-500">Warehouse:</span> <span className="font-medium ml-2">{order.Warehouse?.name || '-'}</span></div>
            <div><span className="text-gray-500">Created By:</span> <span className="font-medium ml-2">{order.creator?.first_name} {order.creator?.last_name}</span></div>
            {order.approver && <div><span className="text-gray-500">Approved By:</span> <span className="font-medium ml-2">{order.approver.first_name} {order.approver.last_name}</span></div>}
          </div>
          {order.notes && <div className="mt-4"><span className="text-sm text-gray-500">Notes:</span><p className="text-sm mt-1">{order.notes}</p></div>}
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Actions</h3>
          <div className="space-y-3">
            {order.status === 'draft' && hasRole('admin', 'manager', 'sales_rep') && (
              <button onClick={() => submitMut.mutate()} disabled={submitMut.isPending} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50">Submit for Approval</button>
            )}
            {order.status === 'pending_approval' && hasRole('admin', 'manager') && (
              <button onClick={() => approveMut.mutate()} disabled={approveMut.isPending} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50">Approve Order</button>
            )}
            {order.status === 'approved' && hasRole('admin', 'warehouse_staff') && (
              <button onClick={() => processMut.mutate()} disabled={processMut.isPending} className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium disabled:opacity-50">Start Processing</button>
            )}
            {order.status === 'processing' && hasRole('admin', 'warehouse_staff') && (
              <button onClick={() => dispatchMut.mutate()} disabled={dispatchMut.isPending} className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50">Mark Dispatched</button>
            )}
            {order.status === 'dispatched' && hasRole('admin', 'manager', 'sales_rep') && (
              <button onClick={() => deliverMut.mutate()} disabled={deliverMut.isPending} className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium disabled:opacity-50">Mark Delivered</button>
            )}
            {!['delivered', 'cancelled'].includes(order.status) && hasRole('admin', 'manager') && (
              <button onClick={() => { if (confirm('Cancel this order?')) cancelMut.mutate() }} disabled={cancelMut.isPending} className="w-full bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 text-sm font-medium border border-red-200">Cancel Order</button>
            )}
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Line Items</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Discount</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-200">
            {order.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm">{item.Product?.name} <span className="text-gray-400">({item.Product?.sku})</span></td>
                <td className="px-4 py-3 text-sm">{item.ProductBatch?.batch_number || '-'}</td>
                <td className="px-4 py-3 text-sm text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-sm text-right">${parseFloat(item.unit_price).toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-right">{item.discount_percent}%</td>
                <td className="px-4 py-3 text-sm text-right font-medium">${parseFloat(item.line_total).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr><td colSpan={5} className="px-4 py-3 text-right text-sm font-medium">Subtotal</td><td className="px-4 py-3 text-right text-sm font-medium">${parseFloat(order.subtotal).toFixed(2)}</td></tr>
            <tr><td colSpan={5} className="px-4 py-3 text-right text-sm font-medium">Tax</td><td className="px-4 py-3 text-right text-sm font-medium">${parseFloat(order.tax_amount).toFixed(2)}</td></tr>
            <tr><td colSpan={5} className="px-4 py-3 text-right text-sm font-bold">Total</td><td className="px-4 py-3 text-right text-sm font-bold text-emerald-600">${parseFloat(order.total_amount).toFixed(2)}</td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
