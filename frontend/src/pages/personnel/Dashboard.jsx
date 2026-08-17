import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur } from '../../api/demandes'
import { getSolde } from '../../api/soldes'
import { getNotifications, marquerToutesLues } from '../../api/notifications'
import DemandesTable from '../../components/DemandesTable'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { formatDateTime } from '../../lib/format'
import { TYPE_NOTIFICATION_LABELS } from '../../lib/labels'

const TYPE_ICON = {
  DEMANDE_CREEE: { emoji: '📋', color: 'bg-blue-100 text-blue-600' },
  STATUT_CHANGE: { emoji: '🔔', color: 'bg-emerald-100 text-emerald-600' },
  SOLDE_MAJ:     { emoji: '💰', color: 'bg-amber-100 text-amber-600' },
}

export default function Dashboard() {
  const { user } = useAuth()
  const [solde, setSolde] = useState(null)
  const [demandes, setDemandes] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const base = user.role === 'ENSEIGNANT' ? '/enseignant' : '/personnel'

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [soldeData, demandesData, notificationsData] = await Promise.all([
        getSolde(user.id),
        getDemandesUtilisateur(user.id),
        getNotifications(user.id)
      ])
      setSolde(soldeData)
      setDemandes(demandesData)
      setNotifications(notificationsData)
      // Auto-mark as read after viewing dashboard
      if (notificationsData.some((n) => !n.statutLecture)) {
        marquerToutesLues(user.id).catch(() => {})
      }
    } catch (err) {
      setError(err.message || 'Impossible de charger le tableau de bord.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user.id])

  const { enAttente, dernieresDemandes } = useMemo(() => {
    const enAttente = demandes.filter((d) => d.statut === 'EN_ATTENTE').length
    const triees = [...demandes].sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation))
    return { enAttente, dernieresDemandes: triees.slice(0, 3) }
  }, [demandes])

  if (loading) return <Loading label="Chargement du tableau de bord…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  const totalDisponible = solde.droitAnnuel + solde.reliquat

  const stats = [
    { label: 'Droit annuel',      value: solde.droitAnnuel,       hint: 'jours / an',       accent: 'text-slate-900',    icon: '📅' },
    { label: 'Reliquat',          value: solde.reliquat,           hint: 'jours reportés',   accent: 'text-slate-900',    icon: '🔄' },
    { label: 'Total disponible',  value: totalDisponible,          hint: 'droit + reliquat', accent: 'text-primary-700',  icon: '📊' },
    { label: 'Congés pris',       value: solde.congesConsommes,    hint: 'jours consommés',  accent: 'text-slate-900',    icon: '✅' },
    { label: 'Solde disponible',  value: solde.soldeDisponible,    hint: 'jours restants',   accent: 'text-emerald-600',  icon: '💚' },
    { label: 'En attente',        value: enAttente,                hint: 'demande(s)',        accent: 'text-amber-600',    icon: '⏳' },
  ]

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bonjour, {user.prenom} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue d'ensemble de vos congés pour l'année {solde.annee}.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{stat.label}</p>
              <span className="text-lg" aria-hidden="true">{stat.icon}</span>
            </div>
            <p className={`mt-2 text-3xl font-bold ${stat.accent}`}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          to={`${base}/nouvelle-demande`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-700"
        >
          <span aria-hidden="true">✏️</span>
          Nouvelle demande
        </Link>
        <Link
          to={`${base}/mes-demandes`}
          className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 transition-colors hover:bg-slate-50"
        >
          <span aria-hidden="true">📄</span>
          Mes demandes
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent requests */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Dernières demandes</h2>
            <Link
              to={`${base}/mes-demandes`}
              className="text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Voir tout →
            </Link>
          </div>
          <DemandesTable
            demandes={dernieresDemandes}
            emptyMessage="Aucune demande pour le moment."
          />
        </section>

        {/* Notifications */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
            <span className="text-xs text-slate-400">{notifications.length} au total</span>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span className="text-3xl" aria-hidden="true">🔔</span>
                <p className="mt-2 text-sm text-slate-400">Aucune notification.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.slice(0, 5).map((n) => {
                  const meta = TYPE_ICON[n.type] || { emoji: '•', color: 'bg-slate-100 text-slate-500' }
                  return (
                    <li key={n.id} className="flex items-start gap-3 px-4 py-3">
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${meta.color}`}>
                        {meta.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-snug text-slate-800">{n.message}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {TYPE_NOTIFICATION_LABELS[n.type] || n.type} · {formatDateTime(n.date)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
