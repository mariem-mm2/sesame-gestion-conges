import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import { ROLE_LABELS } from '../lib/roles'

const MENU = [
  { label: 'Tableau de bord', path: '/rh/dashboard' },
  { label: 'Demandes de congé', path: '/rh/demandes' },
  { label: 'État des congés', path: '/rh/etat-conges' },
  { label: 'Calendrier', path: '/rh/calendrier' },
  { label: 'Personnel', path: '/rh/personnel' },
  { label: 'Enseignants', path: '/rh/enseignants' },
  { label: 'Rapports', path: '/rh/rapports' }
]

export default function RHLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen">
      <Sidebar
        items={MENU}
        userName={`${user.prenom} ${user.nom}`}
        userRole={ROLE_LABELS[user.role]}
        onLogout={logout}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <span className="text-sm font-medium text-slate-500">Espace Ressources humaines</span>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user.prenom} {user.nom}
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
              {`${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()}
            </span>
          </div>
        </header>
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
