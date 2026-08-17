export default function Table({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'Aucune donnée à afficher.',
  emptyIcon = '📭'
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {/* Skeleton rows while loading */}
          {loading &&
            Array.from({ length: 5 }).map((_, rowIndex) => (
              <tr key={`skeleton-${rowIndex}`}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    <div className={`h-4 animate-pulse rounded bg-slate-100 ${rowIndex % 2 === 0 ? 'w-3/4' : 'w-1/2'}`} />
                  </td>
                ))}
              </tr>
            ))}

          {/* Data rows */}
          {!loading &&
            data.map((row, rowIndex) => (
              <tr key={row.id ?? rowIndex} className="transition-colors hover:bg-slate-50/70">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-slate-700">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}

          {/* Empty state */}
          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12">
                <div className="flex flex-col items-center text-center">
                  <span className="text-4xl" aria-hidden="true">{emptyIcon}</span>
                  <p className="mt-3 text-sm font-medium text-slate-500">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
