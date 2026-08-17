import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur, annulerDemande } from '../../api/demandes'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'
import Table from '../../components/Table'
import Button from '../../components/Button'
import ErrorState from '../../components/ErrorState'
import { formatDate, formatDateTime } from '../../lib/format'
import { TYPE_LABELS } from '../../lib/labels'

export default function MesDemandes() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [detail, setDetail] = useState(null)
  const [annulating, setAnnulating] = useState(null)

  const base = user.role === 'ENSEIGNANT' ? '/enseignant' : '/personnel'

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDemandesUtilisateur(user.id)
      setDemandes([...data].sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)))
    } catch (err) {
      setError(err.message || 'Impossible de charger vos demandes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user.id])

  const handleAnnuler = async (id) => {
    setAnnulating(id)
    try {
      const updated = await annulerDemande(id)
      setDemandes((prev) => prev.map((d) => d.id === id ? updated : d))
      if (detail?.id === id) setDetail(updated)
      addToast('Votre demande a été annulée.', 'success')
    } catch (err) {
      addToast(err.message || 'Impossible d\'annuler cette demande.', 'error')
    } finally {
      setAnnulating(null)
    }
  }

  const columns = [
    {
      key: 'dateCreation',
      header: 'Date',
      render: (d) => <span className="text-slate-500">{formatDate(d.dateCreation)}</span>
    },
    {
      key: 'type',
      header: 'Type',
      render: (d) => TYPE_LABELS[d.type] || d.type
    },
    {
      key: 'periode',
      header: 'Période',
      render: (d) => `${formatDate(d.dateDebut)} – ${formatDate(d.dateFin)}`
    },
    {
      key: 'nombreJours',
      header: 'Durée',
      render: (d) => `${d.nombreJours} j`
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (d) => <StatusBadge statut={d.statut} />
    },
    {
      key: 'actions',
      header: '',
      render: (d) => (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setDetail(d)}>
            Détail
          </Button>
          {d.statut === 'EN_ATTENTE' && (
            <Button
              variant="danger"
              size="sm"
              loading={annulating === d.id}
              onClick={() => handleAnnuler(d.id)}
            >
              Annuler
            </Button>
          )}
        </div>
      )
    }
  ]

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes demandes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Suivi de vos demandes de congé, de la plus récente à la plus ancienne.
          </p>
        </div>
        <Link to={`${base}/nouvelle-demande`}>
          <Button>✏️ Nouvelle demande</Button>
        </Link>
      </div>

      {/* Summary chips */}
      {!loading && demandes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Total', value: demandes.length, color: 'bg-slate-100 text-slate-700' },
            { label: 'En attente', value: demandes.filter(d => d.statut === 'EN_ATTENTE').length, color: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
            { label: 'Acceptées', value: demandes.filter(d => d.statut === 'ACCEPTEE').length, color: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
            { label: 'Refusées', value: demandes.filter(d => d.statut === 'REFUSEE').length, color: 'bg-red-50 text-red-700 ring-1 ring-red-200' },
          ].map((chip) => (
            <span key={chip.label} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${chip.color}`}>
              {chip.label} : <strong>{chip.value}</strong>
            </span>
          ))}
        </div>
      )}

      <Table
        columns={columns}
        data={demandes}
        loading={loading}
        emptyMessage="Vous n'avez pas encore de demande de congé."
      />

      {/* Detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setDetail(null)} />
          <div className="relative w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl">
            <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Demande n°{detail.id}
                </h2>
                <p className="text-xs text-slate-400">Soumise le {formatDateTime(detail.dateCreation)}</p>
              </div>
              <button
                onClick={() => setDetail(null)}
                aria-label="Fermer"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </header>
            <div className="px-6 py-5">
              <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50 text-sm">
                {[
                  ['Type de congé', TYPE_LABELS[detail.type] || detail.type],
                  ['Date de début', formatDate(detail.dateDebut)],
                  ['Date de fin', formatDate(detail.dateFin)],
                  ['Durée', `${detail.nombreJours} jour(s)`],
                  ['Motif', detail.motif || '—'],
                  ['Justificatif', detail.justificatif || 'Aucun'],
                  ['Statut', null],
                  ['Commentaire RH', detail.commentaireRH || '—'],
                  ...(detail.dateTraitement ? [['Traitée le', formatDateTime(detail.dateTraitement)]] : []),
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between px-4 py-2.5">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-medium text-slate-900">
                      {label === 'Statut' ? <StatusBadge statut={detail.statut} /> : val}
                    </dd>
                  </div>
                ))}
              </dl>

              {detail.statut === 'EN_ATTENTE' && (
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="danger"
                    loading={annulating === detail.id}
                    onClick={() => handleAnnuler(detail.id)}
                  >
                    Annuler cette demande
                  </Button>
                </div>
              )}

              {detail.statut === 'REFUSEE' && detail.commentaireRH && (
                <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  <strong>Motif du refus :</strong> {detail.commentaireRH}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
