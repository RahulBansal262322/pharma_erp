import { useNavigate } from 'react-router-dom'

export default function PageHeader({ title, subtitle, actions, backTo }) {
  const navigate = useNavigate()

  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            ← Back
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </div>
  )
}
