import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getProduct } from '../../api/productsApi'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import dayjs from 'dayjs'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id).then((r) => r.data.data),
  })

  if (isLoading) return <LoadingSpinner size="lg" />
  if (!product) return <p className="text-gray-500">Product not found</p>

  return (
    <div>
      <PageHeader title={product.name} subtitle={`SKU: ${product.sku}`} backTo="/products" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Product Information</h3>
          <dl className="space-y-3">
            {[
              ['Generic Name', product.generic_name],
              ['Manufacturer', product.manufacturer],
              ['Category', product.Category?.name],
              ['Unit', product.unit_of_measure],
              ['Purchase Price', `$${parseFloat(product.purchase_price).toFixed(2)}`],
              ['Selling Price', `$${parseFloat(product.selling_price).toFixed(2)}`],
              ['Tax Rate', `${product.tax_rate}%`],
              ['Reorder Level', product.reorder_level],
              ['Status', product.is_active ? 'Active' : 'Inactive'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-gray-100">
                <dt className="text-sm text-gray-500">{label}</dt>
                <dd className="text-sm font-medium text-gray-900">{value || '-'}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Batches</h3>
          {product.ProductBatches && product.ProductBatches.length > 0 ? (
            <div className="space-y-3">
              {product.ProductBatches.map((batch) => {
                const isExpiring = dayjs(batch.expiry_date).isBefore(dayjs().add(30, 'day'))
                return (
                  <div key={batch.id} className="p-3 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-800">Batch: {batch.batch_number}</p>
                        {batch.lot_number && <p className="text-xs text-gray-500">Lot: {batch.lot_number}</p>}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${isExpiring ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        Exp: {dayjs(batch.expiry_date).format('MMM D, YYYY')}
                      </span>
                    </div>
                    <div className="mt-2 flex gap-4 text-sm text-gray-600">
                      <span>Received: {batch.quantity_received}</span>
                      <span>Available: {batch.quantity_available}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No batches found</p>
          )}
        </div>
      </div>
    </div>
  )
}
