/**
 * Reusable illustrated empty state.
 * Usage: <EmptyState icon="📄" title="Aucune demande" description="..." action={...} />
 */
export default function EmptyState({ icon = '📭', title = 'Aucun résultat', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="text-5xl" aria-hidden="true">{icon}</span>
      <h3 className="mt-4 text-base font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-xs text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
