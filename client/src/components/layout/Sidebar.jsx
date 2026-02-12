import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import clsx from 'clsx'

const navigation = [
  { name: 'Dashboard', path: '/', icon: '📊', roles: ['admin', 'manager', 'sales_rep', 'warehouse_staff'] },
  { name: 'Products', path: '/products', icon: '💊', roles: ['admin', 'manager', 'sales_rep', 'warehouse_staff'] },
  { name: 'Inventory', path: '/inventory', icon: '📦', roles: ['admin', 'manager', 'warehouse_staff'] },
  { name: 'Customers', path: '/customers', icon: '🏥', roles: ['admin', 'manager', 'sales_rep'] },
  { name: 'Suppliers', path: '/suppliers', icon: '🏭', roles: ['admin', 'manager'] },
  { name: 'Sales Orders', path: '/sales-orders', icon: '📋', roles: ['admin', 'manager', 'sales_rep', 'warehouse_staff'] },
  { name: 'Purchase Orders', path: '/purchase-orders', icon: '🛒', roles: ['admin', 'manager', 'warehouse_staff'] },
  { name: 'Invoices', path: '/invoices', icon: '🧾', roles: ['admin', 'manager', 'sales_rep'] },
  { name: 'Payments', path: '/payments', icon: '💰', roles: ['admin', 'manager'] },
  { name: 'Settings', path: '/settings', icon: '⚙️', roles: ['admin'] },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { hasRole } = useAuth()

  return (
    <aside className={clsx(
      'bg-slate-900 text-white flex flex-col transition-all duration-300 min-h-screen',
      collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-slate-700">
        {!collapsed && <h1 className="text-lg font-bold text-emerald-400">PharmaERP</h1>}
        <button
          onClick={onToggle}
          className="ml-auto text-slate-400 hover:text-white p-1"
        >
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 space-y-1">
        {navigation.filter(item => hasRole(...item.roles)).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => clsx(
              'flex items-center px-4 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-emerald-600 text-white border-r-3 border-emerald-400'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            )}
          >
            <span className="text-lg">{item.icon}</span>
            {!collapsed && <span className="ml-3">{item.name}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
