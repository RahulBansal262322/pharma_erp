import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getCustomer } from '../../api/customersApi'
import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => getCustomer(id).then((r) => r.data.data),
  })

  if (isLoading) return <LoadingSpinner size="lg" />
  if (!customer) return <p>Customer not found</p>

  return (
    <div>
      <PageHeader title={customer.name} subtitle={`${customer.type} customer`} backTo="/customers" />
      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <h3 className="text-lg font-semibold mb-4">Customer Information</h3>
        <dl className="space-y-3">
          {[
            ['Type', customer.type], ['Contact Person', customer.contact_person],
            ['Email', customer.email], ['Phone', customer.phone],
            ['Address', customer.address], ['City', customer.city],
            ['State', customer.state], ['Tax ID', customer.tax_id],
            ['Payment Terms', `${customer.payment_terms_days} days`],
            ['Credit Limit', `$${parseFloat(customer.credit_limit || 0).toFixed(2)}`],
            ['Outstanding Balance', `$${parseFloat(customer.outstanding_balance || 0).toFixed(2)}`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between py-2 border-b border-gray-100">
              <dt className="text-sm text-gray-500">{label}</dt>
              <dd className="text-sm font-medium text-gray-900 capitalize">{value || '-'}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
