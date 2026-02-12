import clsx from 'clsx'

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  pending_approval: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  dispatched: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  ordered: 'bg-blue-100 text-blue-800',
  partially_received: 'bg-orange-100 text-orange-800',
  received: 'bg-green-100 text-green-800',
  sent: 'bg-blue-100 text-blue-800',
  partially_paid: 'bg-orange-100 text-orange-800',
  paid: 'bg-green-100 text-green-800',
  overdue: 'bg-red-100 text-red-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-600',
  issued: 'bg-blue-100 text-blue-800',
  applied: 'bg-green-100 text-green-800',
}

export default function StatusBadge({ status }) {
  const label = status?.replace(/_/g, ' ')
  return (
    <span className={clsx(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
      statusColors[status] || 'bg-gray-100 text-gray-700'
    )}>
      {label}
    </span>
  )
}
