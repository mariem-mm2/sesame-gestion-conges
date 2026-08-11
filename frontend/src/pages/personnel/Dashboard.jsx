import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur } from '../../api/demandes'
import { getSolde } from '../../api/soldes'
import { getNotifications } from '../../api/notifications'
import DemandesTable from '../../components/DemandesTable'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { formatDateTime } from '../../lib/format'
import { TYPE_NOTIFICATION_LABELS } from '../../lib/labels'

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
    } catch (err) {
      setError(err.message || 'Impossible de charger le tableau de bord.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [user.id])

  const { enAttente, dernieresDemandes } = useMemo(() => {
    const enAttente = demandes.filter((demande) => demande.statut === 'EN_ATTENTE').length
    const triees = [...demandes].sort(
      (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)
    )
    return { enAttente, dernieresDemandes: triees.slice(0, 3) }
  }, [demandes])

  if (loading) {
    return <Loading label="Chargement du tableau de bord…" />
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />
  }

  const totalDisponible = solde.droitAnnuel + solde.reliquat

  const stats = [
    {
      label: 'Droit annuel',
      value: solde.droitAnnuel,
      hint: 'jours / an',
      accent: 'text-slate-900'
    },
    {
      label: 'Reliquat',
      value: solde.reliquat,
      hint: 'jours reportés',
      accent: 'text-slate-900'
    },
    {
      label: 'Total disponible',
      value: totalDisponible,
      hint: 'droit + reliquat',
      accent: 'text-primary-700'
    },
    {
      label: 'Congés pris',
      value: solde.congesConsommes,
      hint: 'jours consommés',
      accent: 'text-slate-900'
    },
    {
      label: 'Solde disponible',
      value: solde.soldeDisponible,
      hint: 'jours restants',
      accent: 'text-emerald-600'
    },
    {
      label: 'En attente',
      value: enAttente,
      hint: 'demande(s) à valider',
      accent: 'text-amber-600'
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bonjour, {user.prenom}.</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue d’ensemble de vos congés pour l’année {solde.annee}.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {stat.label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${stat.accent}`}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Dernières demandes</h2>
            <Link
              to={`${base}/mes-demandes`}
              className="text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Voir tout
            </Link>
          </div>
          <DemandesTable
            demandes={dernieresDemandes}
            emptyMessage="Aucune demande pour le moment."
          />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Notifications</h2>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-400">
                Aucune notification.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.slice(0, 5).map((notification) => (
                  <li key={notification.id} className="flex items-start gap-3 px-4 py-3">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        notification.statutLecture ? 'bg-slate-200' : 'bg-primary-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm text-slate-800">{notification.message}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {TYPE_NOTIFICATION_LABELS[notification.type] || notification.type} ·{' '}
                        {formatDateTime(notification.date)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
