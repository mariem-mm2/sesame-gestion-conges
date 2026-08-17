import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur } from '../../api/demandes'
import StatusBadge from '../../components/StatusBadge'
import Table from '../../components/Table'
import ErrorState from '../../components/ErrorState'
import { formatDate } from '../../lib/format'
import { TYPE_LABELS } from '../../lib/labels'

const STATUTS = ['EN_ATTENTE', 'ACCEPTEE', 'REFUSEE', 'ANNULEE']
const STATUT_LABELS = { EN_ATTENTE: 'En attente', ACCEPTEE: 'Acceptée', REFUSEE: 'Refusée', ANNULEE: 'Annulée' }

export default function Historique() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filtreStatut, setFiltreStatut] = useState('')
  const [filtreType, setFiltreType] = useState('')

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDemandesUtilisateur(user.id)
      setDemandes([...data].sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut)))
    } catch (err) {
      setError(err.message || 'Impossible de charger l\'historique.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user.id])

  const filtered = useMemo(() => {
    return demandes.filter((d) => {
      const matchStatut = !filtreStatut || d.statut === filtreStatut
      const matchType = !filtreType || d.type === filtreType
      return matchStatut && matchType
    })
  }, [demandes, filtreStatut, filtreType])

  // Stats for the year
  const annee = new Date().getFullYear()
  const stats = useMemo(() => {
    const deAnnee = demandes.filter((d) => new Date(d.dateDebut).getFullYear() === annee)
    return {
      total: deAnnee.length,
      joursAcceptes: deAnnee.filter(d => d.statut === 'ACCEPTEE').reduce((s, d) => s + d.nombreJours, 0),
      acceptees: deAnnee.filter(d => d.statut === 'ACCEPTEE').length,
      refusees: deAnnee.filter(d => d.statut === 'REFUSEE').length,
    }
  }, [demandes, annee])

  const columns = [
    {
      key: 'dateDebut',
      header: 'Début',
      render: (d) => formatDate(d.dateDebut)
    },
    {
      key: 'dateFin',
      header: 'Fin',
      render: (d) => formatDate(d.dateFin)
    },
    {
      key: 'type',
      header: 'Type',
      render: (d) => TYPE_LABELS[d.type] || d.type
    },
    {
      key: 'nombreJours',
      header: 'Durée',
      render: (d) => `${d.nombreJours} j`
    },
    {
      key: 'motif',
      header: 'Motif',
      render: (d) => (
        <span className="max-w-[160px] truncate block text-slate-500">
          {d.motif || '—'}
        </span>
      )
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (d) => <StatusBadge statut={d.statut} />
    },
    {
      key: 'commentaireRH',
      header: 'Commentaire RH',
      render: (d) => (
        <span className="max-w-[180px] truncate block text-slate-500">
          {d.commentaireRH || '—'}
        </span>
      )
    }
  ]

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Historique des congés</h1>
        <p className="mt-1 text-sm text-slate-500">
          Toutes vos demandes, passées et à venir, triées par date de début.
        </p>
      </div>

      {/* Year summary */}
      {!loading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: `Demandes ${annee}`, value: stats.total, color: 'text-slate-900' },
            { label: 'Jours acceptés', value: stats.joursAcceptes, color: 'text-emerald-600' },
            { label: 'Acceptées', value: stats.acceptees, color: 'text-emerald-600' },
            { label: 'Refusées', value: stats.refusees, color: 'text-red-600' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
              <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => <option key={s} value={s}>{STATUT_LABELS[s]}</option>)}
        </select>
        <select
          value={filtreType}
          onChange={(e) => setFiltreType(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="">Tous les types</option>
          {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {(filtreStatut || filtreType) && (
          <button
            onClick={() => { setFiltreStatut(''); setFiltreType('') }}
            className="rounded-md px-3 py-2 text-sm text-slate-500 hover:text-slate-700"
          >
            × Réinitialiser
          </button>
        )}
        <span className="flex items-center text-xs text-slate-400">
          {filtered.length} résultat(s)
        </span>
      </div>

      <Table
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="Aucun congé dans votre historique."
      />
    </div>
  )
}
