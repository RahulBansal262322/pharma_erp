import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getSalesOrders } from '../../api/ordersApi'
import { useAuth } from '../../contexts/AuthContext'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import dayjs from 'dayjs'

export default function SalesOrderListPage() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['sales-orders', page, search, status],
    queryFn: () => getSalesOrders({ page, limit: 20, search, ...(status && { status }) }).then((r) => r.data),
  })

  const columns = [
    { key: 'order_number', label: 'Order #' },
    { key: 'customer', label: 'Customer', render: (row) => row.Customer?.name || '-' },
    { key: 'order_date', label: 'Date', render: (row) => dayjs(row.order_date).format('MMM D, YYYY') },
    { key: 'total_amount', label: 'Total', render: (row) => `$${parseFloat(row.total_amount).toLocaleString()}` },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'creator', label: 'Created By', render: (row) => row.creator ? `${row.creator.first_name} ${row.creator.last_name}` : '-' },
  ]

  const statuses = ['', 'draft', 'pending_approval', 'approved', 'processing', 'dispatched', 'delivered', 'cancelled']

  return (
    <div>
      <PageHeader title="Sales Orders" subtitle="Manage customer orders"
        actions={hasRole('admin', 'manager', 'sales_rep') && (
          <button onClick={() => navigate('/sales-orders/new')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">+ New Sales Order</button>
        )}
      />
      <div className="mb-4 flex gap-3">
        <input type="text" placeholder="Search by order number..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
          {statuses.map((s) => <option key={s} value={s}>{s ? s.replace(/_/g, ' ') : 'All statuses'}</option>)}
        </select>
      </div>
      <DataTable columns={columns} data={data?.data} loading={isLoading} emptyMessage="No sales orders yet" onRowClick={(row) => navigate(`/sales-orders/${row.id}`)} />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
