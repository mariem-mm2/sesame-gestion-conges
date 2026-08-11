const STATUT_STYLES = {
  EN_ATTENTE: {
    label: 'En attente',
    className: 'bg-amber-50 text-amber-700 ring-amber-200'
  },
  ACCEPTEE: {
    label: 'Acceptée',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200'
  },
  REFUSEE: {
    label: 'Refusée',
    className: 'bg-red-50 text-red-700 ring-red-200'
  },
  ANNULEE: {
    label: 'Annulée',
    className: 'bg-slate-100 text-slate-600 ring-slate-300'
  }
}

export default function StatusBadge({ statut }) {
  const style = STATUT_STYLES[statut] || {
    label: statut,
    className: 'bg-slate-100 text-slate-600 ring-slate-300'
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.className}`}
    >
      {style.label}
    </span>
  )
}
