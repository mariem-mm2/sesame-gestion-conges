import Table from './Table'
import StatusBadge from './StatusBadge'
import { formatDate } from '../lib/format'
import { TYPE_LABELS } from '../lib/labels'

export default function DemandesTable({ demandes = [], loading = false, emptyMessage }) {
  const columns = [
    {
      key: 'dateCreation',
      header: 'Date',
      render: (demande) => formatDate(demande.dateCreation)
    },
    {
      key: 'type',
      header: 'Type',
      render: (demande) => TYPE_LABELS[demande.type] || demande.type
    },
    {
      key: 'dateDebut',
      header: 'Début',
      render: (demande) => formatDate(demande.dateDebut)
    },
    {
      key: 'dateFin',
      header: 'Fin',
      render: (demande) => formatDate(demande.dateFin)
    },
    {
      key: 'nombreJours',
      header: 'Durée',
      render: (demande) => `${demande.nombreJours} j`
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (demande) => <StatusBadge statut={demande.statut} />
    }
  ]

  return (
    <Table
      columns={columns}
      data={demandes}
      loading={loading}
      emptyMessage={emptyMessage || 'Aucune demande de congé.'}
    />
  )
}
