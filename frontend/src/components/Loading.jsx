export default function Loading({ label = 'Chargement…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-slate-400">
      {/* Animated SESAME-colored ring */}
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#1a2e6e]" />
      </div>
      <span className="text-sm font-medium text-slate-500">{label}</span>
    </div>
  )
}
