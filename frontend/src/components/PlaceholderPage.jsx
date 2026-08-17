export default function PlaceholderPage({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1a2e6e]/5">
        <svg className="h-8 w-8 text-[#1a2e6e]/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h1 className="mt-5 text-xl font-bold text-slate-800">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {description || 'Cette fonctionnalité sera disponible dans la prochaine version.'}
      </p>
      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1a2e6e]/5 px-4 py-2 text-xs font-semibold text-[#1a2e6e]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#2ec4b6]" />
        Module en développement
      </div>
    </div>
  )
}
