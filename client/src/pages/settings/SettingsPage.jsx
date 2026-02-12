import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axiosInstance'
import PageHeader from '../../components/common/PageHeader'
import DataTable from '../../components/common/DataTable'
import Modal from '../../components/common/Modal'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showUserModal, setShowUserModal] = useState(false)
  const [userForm, setUserForm] = useState({ email: '', password: '', first_name: '', last_name: '', role: 'sales_rep' })

  const { data: tenant } = useQuery({
    queryKey: ['tenant'],
    queryFn: () => api.get('/tenant').then((r) => r.data.data),
  })

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then((r) => r.data),
  })

  const createUserMut = useMutation({
    mutationFn: (data) => api.post('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User created!')
      setShowUserModal(false)
      setUserForm({ email: '', password: '', first_name: '', last_name: '', role: 'sales_rep' })
    },
    onError: (err) => toast.error(err.response?.data?.error?.message || 'Failed'),
  })

  const userColumns = [
    { key: 'first_name', label: 'First Name' },
    { key: 'last_name', label: 'Last Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (row) => <span className="capitalize">{row.role?.replace('_', ' ')}</span> },
    { key: 'is_active', label: 'Status', render: (row) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
        {row.is_active ? 'Active' : 'Inactive'}
      </span>
    )},
  ]

  const set = (f) => (e) => setUserForm({ ...userForm, [f]: e.target.value })

  return (
    <div>
      <PageHeader title="Settings" subtitle="Organization & user management" />

      {/* Tenant Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6 max-w-2xl">
        <h3 className="text-lg font-semibold mb-4">Organization Details</h3>
        {tenant && (
          <dl className="space-y-3">
            {[
              ['Name', tenant.name], ['Organization ID', tenant.slug],
              ['Email', tenant.email], ['Phone', tenant.phone],
              ['Address', tenant.address],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-gray-100">
                <dt className="text-sm text-gray-500">{label}</dt>
                <dd className="text-sm font-medium text-gray-900">{value || '-'}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Users */}
      <div className="mb-4 flex justify-between items-center">
        <h3 className="text-lg font-semibold">Users</h3>
        <button onClick={() => setShowUserModal(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium">+ Add User</button>
      </div>
      <DataTable columns={userColumns} data={usersData?.data} loading={loadingUsers} emptyMessage="No users" />

      <Modal isOpen={showUserModal} onClose={() => setShowUserModal(false)} title="Add User">
        <form onSubmit={(e) => { e.preventDefault(); createUserMut.mutate(userForm) }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input value={userForm.first_name} onChange={set('first_name')} required className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input value={userForm.last_name} onChange={set('last_name')} required className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" value={userForm.email} onChange={set('email')} required className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <input type="password" value={userForm.password} onChange={set('password')} required minLength={8} className="w-full px-3 py-2 border rounded-lg outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <select value={userForm.role} onChange={set('role')} className="w-full px-3 py-2 border rounded-lg outline-none">
              {['admin', 'manager', 'sales_rep', 'warehouse_staff'].map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select></div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={createUserMut.isPending} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50">{createUserMut.isPending ? 'Creating...' : 'Create User'}</button>
            <button type="button" onClick={() => setShowUserModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
