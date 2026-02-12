import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getInvoice, sendInvoice, cancelInvoice } from '../../api/invoicesApi'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => getInvoice(id).then((r) => r.data.data),
  })

  const sendMut = useMutation({
    mutationFn: () => sendInvoice(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['invoice', id] }); toast.success('Invoice sent') },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const cancelMut = useMutation({
    mutationFn: () => cancelInvoice(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['invoice', id] }); toast.success('Invoice cancelled') },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  if (isLoading) return <LoadingSpinner size="lg" />
  if (!invoice) return <p>Invoice not found</p>

  const balanceDue = parseFloat(invoice.total_amount) - parseFloat(invoice.amount_paid)

  return (
    <div>
      <PageHeader title={`Invoice ${invoice.invoice_number}`} backTo="/invoices"
        actions={<StatusBadge status={invoice.status} />} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Invoice Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Customer:</span> <span className="font-medium ml-2">{invoice.Customer?.name}</span></div>
            <div><span className="text-gray-500">Type:</span> <span className="font-medium ml-2 capitalize">{invoice.Customer?.type}</span></div>
            <div><span className="text-gray-500">Issue Date:</span> <span className="font-medium ml-2">{dayjs(invoice.issue_date).format('MMM D, YYYY')}</span></div>
            <div><span className="text-gray-500">Due Date:</span> <span className="font-medium ml-2">{dayjs(invoice.due_date).format('MMM D, YYYY')}</span></div>
            {invoice.SalesOrder && <div><span className="text-gray-500">Sales Order:</span> <span className="font-medium ml-2">{invoice.SalesOrder.order_number}</span></div>}
            <div><span className="text-gray-500">Created By:</span> <span className="font-medium ml-2">{invoice.creator?.first_name} {invoice.creator?.last_name}</span></div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">${parseFloat(invoice.subtotal).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Tax</span><span className="font-medium">${parseFloat(invoice.tax_amount).toFixed(2)}</span></div>
            <div className="flex justify-between border-t pt-2"><span className="font-medium">Total</span><span className="font-bold">${parseFloat(invoice.total_amount).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Paid</span><span className="font-medium text-green-600">${parseFloat(invoice.amount_paid).toFixed(2)}</span></div>
            <div className="flex justify-between border-t pt-2"><span className="font-bold">Balance Due</span><span className="font-bold text-red-600">${balanceDue.toFixed(2)}</span></div>
          </div>

          <div className="mt-6 space-y-3">
            {invoice.status === 'draft' && hasRole('admin', 'manager') && (
              <button onClick={() => sendMut.mutate()} disabled={sendMut.isPending} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50">Send Invoice</button>
            )}
            {!['paid', 'cancelled'].includes(invoice.status) && hasRole('admin') && (
              <button onClick={() => { if (confirm('Cancel this invoice?')) cancelMut.mutate() }} className="w-full bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 text-sm font-medium border border-red-200">Cancel Invoice</button>
            )}
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Line Items</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-200">
            {invoice.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm">{item.description}{item.Product && <span className="text-gray-400 ml-1">({item.Product.sku})</span>}</td>
                <td className="px-4 py-3 text-sm text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-sm text-right">${parseFloat(item.unit_price).toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-right font-medium">${parseFloat(item.line_total).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payments */}
      {invoice.Payments && invoice.Payments.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Payment History</h3>
          <div className="space-y-2">
            {invoice.Payments.map((p) => (
              <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium">{p.payment_number}</p>
                  <p className="text-xs text-gray-500">{dayjs(p.payment_date).format('MMM D, YYYY')} - {p.payment_method}</p>
                </div>
                <span className="text-sm font-medium text-green-600">${parseFloat(p.amount).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
