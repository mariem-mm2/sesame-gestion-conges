export default function PlaceholderPage({ title, description }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-50">
        <svg className="h-6 w-6 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      </div>
      <h1 className="mt-4 text-xl font-semibold text-slate-800">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {description || 'Cette page sera développée à la prochaine étape du prototype.'}
      </p>
      <div className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary-50 px-4 py-2 text-xs font-medium text-primary-700">
        <span className="h-2 w-2 animate-pulse rounded-full bg-primary-500" />
        Module en construction
      </div>
    </div>
  )
}
