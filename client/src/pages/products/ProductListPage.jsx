import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getProducts } from '../../api/productsApi'
import { useAuth } from '../../contexts/AuthContext'
import DataTable from '../../components/common/DataTable'
import Pagination from '../../components/common/Pagination'
import PageHeader from '../../components/common/PageHeader'

export default function ProductListPage() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['products', page, search],
    queryFn: () => getProducts({ page, limit: 20, search }).then((r) => r.data),
  })

  const columns = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Product Name' },
    { key: 'generic_name', label: 'Generic Name' },
    { key: 'manufacturer', label: 'Manufacturer' },
    { key: 'Category', label: 'Category', render: (row) => row.Category?.name || '-' },
    { key: 'selling_price', label: 'Price', render: (row) => `$${parseFloat(row.selling_price).toFixed(2)}` },
    { key: 'reorder_level', label: 'Reorder Level' },
  ]

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage your product catalog"
        actions={
          hasRole('admin', 'manager') && (
            <button
              onClick={() => navigate('/products/new')}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm font-medium"
            >
              + Add Product
            </button>
          )
        }
      />

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.data}
        loading={isLoading}
        emptyMessage="No products found. Add your first product!"
        onRowClick={(row) => navigate(`/products/${row.id}`)}
      />
      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
