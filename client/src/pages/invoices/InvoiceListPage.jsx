import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getInvoices } from '../../api/invoicesApi'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import dayjs from 'dayjs'

export default function InvoiceListPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', page, search, status],
    queryFn: () => getInvoices({ page, limit: 20, search, ...(status && { status }) }).then((r) => r.data),
  })

  const columns = [
    { key: 'invoice_number', label: 'Invoice #' },
    { key: 'customer', label: 'Customer', render: (row) => row.Customer?.name || '-' },
    { key: 'issue_date', label: 'Issue Date', render: (row) => dayjs(row.issue_date).format('MMM D, YYYY') },
    { key: 'due_date', label: 'Due Date', render: (row) => dayjs(row.due_date).format('MMM D, YYYY') },
    { key: 'total_amount', label: 'Total', render: (row) => `$${parseFloat(row.total_amount).toLocaleString()}` },
    { key: 'amount_paid', label: 'Paid', render: (row) => `$${parseFloat(row.amount_paid).toLocaleString()}` },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  ]

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Manage billing and invoices" />
      <div className="mb-4 flex gap-3">
        <input type="text" placeholder="Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
          <option value="">All statuses</option>
          {['draft', 'sent', 'partially_paid', 'paid', 'overdue', 'cancelled'].map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>
      <DataTable columns={columns} data={data?.data} loading={isLoading} emptyMessage="No invoices yet" onRowClick={(row) => navigate(`/invoices/${row.id}`)} />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
