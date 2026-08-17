const STATUT_STYLES = {
  EN_ATTENTE: { label: 'En attente', dot: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700 ring-amber-200'   },
  ACCEPTEE:   { label: 'Acceptée',   dot: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  REFUSEE:    { label: 'Refusée',    dot: 'bg-red-400',     badge: 'bg-red-50 text-red-700 ring-red-200'         },
  ANNULEE:    { label: 'Annulée',    dot: 'bg-slate-400',   badge: 'bg-slate-100 text-slate-600 ring-slate-300'  },
}

export default function StatusBadge({ statut }) {
  const style = STATUT_STYLES[statut] || {
    label: statut,
    dot: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600 ring-slate-300'
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  )
}
