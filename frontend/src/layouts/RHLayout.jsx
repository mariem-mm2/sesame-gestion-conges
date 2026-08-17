import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import NotificationPanel from '../components/NotificationPanel'
import { ROLE_LABELS } from '../lib/roles'

const MENU = [
  { label: 'Tableau de bord',   path: '/rh/dashboard',   icon: '📊' },
  { label: 'Demandes de congé', path: '/rh/demandes',     icon: '📋' },
  { label: 'État des congés',   path: '/rh/etat-conges',  icon: '📈' },
  { label: 'Calendrier',        path: '/rh/calendrier',   icon: '📅' },
  { label: 'Personnel',         path: '/rh/personnel',    icon: '👥' },
  { label: 'Enseignants',       path: '/rh/enseignants',  icon: '🎓' },
  { label: 'Rapports',          path: '/rh/rapports',     icon: '📑' },
  { label: 'Mon profil',        path: '/rh/profil',       icon: '👤' },
]

export default function RHLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        items={MENU}
        userName={`${user.prenom} ${user.nom}`}
        userRole={ROLE_LABELS[user.role]}
        onLogout={logout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <span className="text-sm font-medium text-slate-500">Espace Ressources humaines</span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationPanel />
            <div className="flex items-center gap-2.5">
              <span className="hidden text-sm text-slate-600 sm:inline">{user.prenom} {user.nom}</span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1a2e6e] text-sm font-semibold text-white">
                {`${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()}
              </span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-slate-50/40 p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
