import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPayments, recordPayment } from '../../api/invoicesApi'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

export default function PaymentListPage() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ invoiceId: '', amount: '', paymentMethod: 'bank_transfer', paymentDate: dayjs().format('YYYY-MM-DD'), referenceNumber: '', notes: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['payments', page],
    queryFn: () => getPayments({ page, limit: 20 }).then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: recordPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      toast.success('Payment recorded!')
      setShowModal(false)
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const columns = [
    { key: 'payment_number', label: 'Payment #' },
    { key: 'invoice', label: 'Invoice', render: (row) => row.Invoice?.invoice_number || '-' },
    { key: 'customer', label: 'Customer', render: (row) => row.Customer?.name || '-' },
    { key: 'amount', label: 'Amount', render: (row) => `$${parseFloat(row.amount).toFixed(2)}` },
    { key: 'payment_method', label: 'Method', render: (row) => <span className="capitalize">{row.payment_method?.replace('_', ' ')}</span> },
    { key: 'payment_date', label: 'Date', render: (row) => dayjs(row.payment_date).format('MMM D, YYYY') },
    { key: 'recorder', label: 'Recorded By', render: (row) => row.recorder ? `${row.recorder.first_name} ${row.recorder.last_name}` : '-' },
  ]

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value })

  return (
    <div>
      <PageHeader title="Payments" subtitle="Track payment records"
        actions={
          <button onClick={() => setShowModal(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">+ Record Payment</button>
        }
      />
      <DataTable columns={columns} data={data?.data} loading={isLoading} emptyMessage="No payments recorded yet" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Record Payment">
        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate({ ...form, amount: parseFloat(form.amount) }) }} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Invoice ID *</label>
            <input value={form.invoiceId} onChange={set('invoiceId')} required placeholder="Paste invoice UUID" className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
              <input type="number" step="0.01" value={form.amount} onChange={set('amount')} required className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Method *</label>
              <select value={form.paymentMethod} onChange={set('paymentMethod')} className="w-full px-3 py-2 border rounded-lg outline-none">
                {['cash', 'bank_transfer', 'cheque', 'upi', 'other'].map((m) => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={form.paymentDate} onChange={set('paymentDate')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Reference #</label>
              <input value={form.referenceNumber} onChange={set('referenceNumber')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{mutation.isPending ? 'Recording...' : 'Record Payment'}</button>
            <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
