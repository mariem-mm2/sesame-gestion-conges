import { NavLink } from 'react-router-dom'

export default function Sidebar({ items = [], userName, userRole, onLogout }) {
  return (
    <aside className="flex w-64 shrink-0 flex-col bg-primary-900 text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="text-lg font-bold tracking-tight">Université</div>
        <div className="text-sm text-primary-300">Gestion des congés</div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-800 text-white'
                  : 'text-primary-200 hover:bg-primary-800/50 hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <div className="text-sm font-medium">{userName}</div>
        <div className="text-xs text-primary-300">{userRole}</div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 w-full rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
        >
          Se déconnecter
        </button>
      </div>
    </aside>
  )
}
