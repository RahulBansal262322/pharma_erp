import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSuppliers, createSupplier } from '../../api/suppliersApi'
import { useAuth } from '../../contexts/AuthContext'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'

export default function SupplierListPage() {
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', contact_person: '', email: '', phone: '', address: '', city: '', payment_terms_days: '30', lead_time_days: '7' })

  const { data, isLoading } = useQuery({
    queryKey: ['suppliers', page, search],
    queryFn: () => getSuppliers({ page, limit: 20, search }).then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: createSupplier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] })
      toast.success('Supplier created!')
      setShowModal(false)
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'contact_person', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'lead_time_days', label: 'Lead Time', render: (row) => `${row.lead_time_days} days` },
  ]

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value })

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Manage your suppliers"
        actions={hasRole('admin', 'manager') && (
          <button onClick={() => setShowModal(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">+ Add Supplier</button>
        )}
      />
      <div className="mb-4">
        <input type="text" placeholder="Search suppliers..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
      </div>
      <DataTable columns={columns} data={data?.data} loading={isLoading} emptyMessage="No suppliers yet" />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Supplier">
        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate({ ...form, payment_terms_days: parseInt(form.payment_terms_days), lead_time_days: parseInt(form.lead_time_days) }) }} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input value={form.name} onChange={set('name')} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Contact</label><input value={form.contact_person} onChange={set('contact_person')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" value={form.email} onChange={set('email')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input value={form.phone} onChange={set('phone')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">City</label><input value={form.city} onChange={set('city')} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{mutation.isPending ? 'Creating...' : 'Create'}</button>
            <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
