import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/Sidebar'
import NotificationPanel from '../components/NotificationPanel'
import { ROLE_LABELS } from '../lib/roles'

const MENUS = {
  PERSONNEL: [
    { label: 'Tableau de bord',  path: '/personnel/dashboard',       icon: '🏠' },
    { label: 'Nouvelle demande', path: '/personnel/nouvelle-demande', icon: '✏️' },
    { label: 'Mes demandes',     path: '/personnel/mes-demandes',     icon: '📄' },
    { label: 'Historique',       path: '/personnel/historique',       icon: '📅' },
    { label: 'Mon profil',       path: '/personnel/profil',           icon: '👤' },
  ],
  ENSEIGNANT: [
    { label: 'Tableau de bord',  path: '/enseignant/dashboard',        icon: '🏠' },
    { label: 'Nouvelle demande', path: '/enseignant/nouvelle-demande', icon: '✏️' },
    { label: 'Mes demandes',     path: '/enseignant/mes-demandes',     icon: '📄' },
    { label: 'Mon profil',       path: '/enseignant/profil',           icon: '👤' },
  ],
}

export default function PersonnelLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menu = MENUS[user.role] || MENUS.PERSONNEL

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        items={menu}
        userName={`${user.prenom} ${user.nom}`}
        userRole={ROLE_LABELS[user.role]}
        onLogout={logout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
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
            <span className="text-sm font-medium text-slate-500">{ROLE_LABELS[user.role]}</span>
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
