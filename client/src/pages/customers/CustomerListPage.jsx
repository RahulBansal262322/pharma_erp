import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getCustomers, createCustomer } from '../../api/customersApi'
import { useAuth } from '../../contexts/AuthContext'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'

export default function CustomerListPage() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'pharmacy', contact_person: '', email: '', phone: '', address: '', city: '', state: '', payment_terms_days: '30', credit_limit: '0' })

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: () => getCustomers({ page, limit: 20, search }).then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      toast.success('Customer created!')
      setShowModal(false)
      setForm({ name: '', type: 'pharmacy', contact_person: '', email: '', phone: '', address: '', city: '', state: '', payment_terms_days: '30', credit_limit: '0' })
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type', render: (row) => <span className="capitalize">{row.type}</span> },
    { key: 'contact_person', label: 'Contact Person' },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'outstanding_balance', label: 'Balance', render: (row) => `$${parseFloat(row.outstanding_balance || 0).toFixed(2)}` },
  ]

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value })

  return (
    <div>
      <PageHeader title="Customers" subtitle="Manage retailers, hospitals, pharmacies"
        actions={hasRole('admin', 'manager', 'sales_rep') && (
          <button onClick={() => setShowModal(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">+ Add Customer</button>
        )}
      />
      <div className="mb-4">
        <input type="text" placeholder="Search customers..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
      </div>
      <DataTable columns={columns} data={data?.data} loading={isLoading} emptyMessage="No customers yet" onRowClick={(row) => navigate(`/customers/${row.id}`)} />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Customer" size="lg">
        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate({ ...form, payment_terms_days: parseInt(form.payment_terms_days), credit_limit: parseFloat(form.credit_limit) }) }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input value={form.name} onChange={set('name')} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select value={form.type} onChange={set('type')} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                {['pharmacy', 'hospital', 'clinic', 'retailer', 'wholesaler', 'other'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label><input value={form.contact_person} onChange={set('contact_person')} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" value={form.email} onChange={set('email')} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input value={form.phone} onChange={set('phone')} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">City</label><input value={form.city} onChange={set('city')} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Address</label><textarea value={form.address} onChange={set('address')} rows={2} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{mutation.isPending ? 'Creating...' : 'Create'}</button>
            <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
