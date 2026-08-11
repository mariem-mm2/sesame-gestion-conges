import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import { ROLE_LABELS } from '../lib/roles'

const MENUS = {
  PERSONNEL: [
    { label: 'Tableau de bord', path: '/personnel/dashboard' },
    { label: 'Nouvelle demande', path: '/personnel/nouvelle-demande' },
    { label: 'Mes demandes', path: '/personnel/mes-demandes' },
    { label: 'Historique', path: '/personnel/historique' }
  ],
  ENSEIGNANT: [
    { label: 'Tableau de bord', path: '/enseignant/dashboard' },
    { label: 'Nouvelle demande', path: '/enseignant/nouvelle-demande' },
    { label: 'Mes demandes', path: '/enseignant/mes-demandes' }
  ]
}

function UserAvatar({ prenom, nom }) {
  const initials = `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase()
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm text-slate-600 sm:inline">
        {prenom} {nom}
      </span>
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
        {initials}
      </span>
    </div>
  )
}

export default function PersonnelLayout() {
  const { user, logout } = useAuth()
  const menu = MENUS[user.role] || MENUS.PERSONNEL

  return (
    <div className="flex min-h-screen">
      <Sidebar
        items={menu}
        userName={`${user.prenom} ${user.nom}`}
        userRole={ROLE_LABELS[user.role]}
        onLogout={logout}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <span className="text-sm font-medium text-slate-500">
            {ROLE_LABELS[user.role]}
          </span>
          <UserAvatar prenom={user.prenom} nom={user.nom} />
        </header>
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
