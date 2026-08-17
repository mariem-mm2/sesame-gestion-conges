import { useEffect, useState } from 'react'
import { getAuditLogs } from '../../api/utilisateurs'
import Table from '../../components/Table'
import Button from '../../components/Button'
import ErrorState from '../../components/ErrorState'
import { formatDateTime } from '../../lib/format'

export default function AuditLog() {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const charger = async (p = 0) => {
    setLoading(true); setError(null)
    try {
      setData(await getAuditLogs(p, 50))
      setPage(p)
    } catch (err) {
      setError(err.message || 'Impossible de charger le journal d\'audit.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { charger(0) }, [])

  const columns = [
    { key: 'date', header: 'Date', render: (l) => formatDateTime(l.date) },
    { key: 'utilisateur', header: 'Utilisateur', render: (l) => l.utilisateurNom || 'Système' },
    { key: 'action', header: 'Action', render: (l) => (
      <span className="font-medium text-slate-800">{l.action}</span>
    )},
    { key: 'details', header: 'Détails', render: (l) => (
      <span className="text-slate-500">{l.details || '—'}</span>
    )},
    { key: 'ip', header: 'IP', render: (l) => l.adresseIp || '—' }
  ]

  if (error) return <ErrorState message={error} onRetry={() => charger(page)} />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Journal d'audit</h1>
        <p className="mt-1 text-sm text-slate-500">
          Historique des actions importantes effectuées sur la plateforme.
        </p>
      </div>

      <Table
        columns={columns}
        data={data?.content ?? []}
        loading={loading}
        emptyMessage="Aucune entrée dans le journal."
      />

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page + 1} sur {data.totalPages} · {data.totalElements} entrée(s)
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => charger(page - 1)}>
              Précédent
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => charger(page + 1)}>
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
