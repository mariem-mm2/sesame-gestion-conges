import { useEffect, useRef, useState } from 'react'
import { getNotifications, getNonLues, marquerToutesLues } from '../api/notifications'
import { useAuth } from '../context/AuthContext'
import { formatDateTime } from '../lib/format'
import { TYPE_NOTIFICATION_LABELS } from '../lib/labels'

const TYPE_ICON_COLOR = {
  DEMANDE_CREEE: 'bg-blue-100 text-blue-600',
  STATUT_CHANGE: 'bg-emerald-100 text-emerald-600',
  SOLDE_MAJ:     'bg-amber-100 text-amber-600'
}

function BellIcon({ hasBadge, count }) {
  return (
    <span className="relative inline-flex">
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {hasBadge && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </span>
  )
}

export default function NotificationPanel() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [nonLues, setNonLues] = useState(0)
  const [loading, setLoading] = useState(false)
  const panelRef = useRef(null)

  const charger = async () => {
    try {
      const [notifs, countData] = await Promise.all([
        getNotifications(user.id),
        getNonLues(user.id)
      ])
      setNotifications(notifs)
      setNonLues(countData.count ?? 0)
    } catch {
      // silent fail
    }
  }

  // Poll every 30 seconds for new notifications
  useEffect(() => {
    charger()
    const interval = setInterval(charger, 30_000)
    return () => clearInterval(interval)
  }, [user.id])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleOpen = async () => {
    setOpen((prev) => !prev)
    if (!open && nonLues > 0) {
      // fetch fresh list when opening
      setLoading(true)
      try {
        const notifs = await getNotifications(user.id)
        setNotifications(notifs)
      } finally {
        setLoading(false)
      }
    }
  }

  const handleMarquerLues = async () => {
    try {
      await marquerToutesLues(user.id)
      setNonLues(0)
      setNotifications((prev) => prev.map((n) => ({ ...n, statutLecture: true })))
    } catch {
      // silent fail
    }
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={handleOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500"
        aria-label={`Notifications${nonLues > 0 ? ` (${nonLues} non lues)` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <BellIcon hasBadge={nonLues > 0} count={nonLues} />
      </button>

      {open && (
        <>
          {/* Backdrop for mobile */}
          <div className="fixed inset-0 z-40 sm:hidden" onClick={() => setOpen(false)} />

          <div
            role="dialog"
            aria-label="Panneau des notifications"
            className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              {nonLues > 0 && (
                <button
                  onClick={handleMarquerLues}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  Tout marquer comme lu
                </button>
              )}
            </div>

            {/* List */}
            <ul className="max-h-96 divide-y divide-slate-50 overflow-y-auto">
              {loading && (
                <li className="px-4 py-6 text-center text-sm text-slate-400">
                  Chargement…
                </li>
              )}
              {!loading && notifications.length === 0 && (
                <li className="px-4 py-10 text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <p className="text-sm text-slate-400">Aucune notification.</p>
                </li>
              )}
              {!loading && notifications.map((n) => (
                <li
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 transition-colors ${n.statutLecture ? '' : 'bg-primary-50/50'}`}
                >
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${TYPE_ICON_COLOR[n.type] || 'bg-slate-100 text-slate-500'}`}>
                    {n.type === 'DEMANDE_CREEE' ? '📋' : n.type === 'STATUT_CHANGE' ? '🔔' : '💰'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm leading-snug ${n.statutLecture ? 'text-slate-600' : 'font-medium text-slate-800'}`}>
                      {n.message}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {TYPE_NOTIFICATION_LABELS[n.type] || n.type} · {formatDateTime(n.date)}
                    </p>
                  </div>
                  {!n.statutLecture && (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary-500" aria-label="Non lue" />
                  )}
                </li>
              ))}
            </ul>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-slate-100 px-4 py-2 text-center">
                <p className="text-xs text-slate-400">
                  {notifications.length} notification(s) · {nonLues} non lue(s)
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
