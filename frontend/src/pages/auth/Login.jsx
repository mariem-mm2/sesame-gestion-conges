import { useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { DEFAULT_HOME } from '../../lib/roles'

const DEMO_ACCOUNTS = [
  { email: 'jean.dupont@universite.fr',   password: 'jdupont', label: 'Personnel',  initials: 'JD' },
  { email: 'paul.durand@universite.fr',   password: 'pdurand', label: 'Enseignant', initials: 'PD' },
  { email: 'ahmed.benali@universite.fr',  password: 'rh1',     label: 'RH',         initials: 'AB' },
  { email: 'sophie.martin@universite.fr', password: 'admin1',  label: 'Admin',      initials: 'SM' },
]

const ROLE_COLORS = {
  Personnel:  'bg-blue-50 text-blue-700 ring-blue-200',
  Enseignant: 'bg-violet-50 text-violet-700 ring-violet-200',
  RH:         'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Admin:      'bg-amber-50 text-amber-700 ring-amber-200',
}

function EyeIcon({ open }) {
  return open ? (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [error, setError]       = useState(null)
  const [loading, setLoading]   = useState(false)

  if (user) return <Navigate to={DEFAULT_HOME[user.role] || '/login'} replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Veuillez renseigner votre email et votre mot de passe.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await login(email.trim(), password)
      navigate(DEFAULT_HOME[data.role] || '/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (account) => {
    setEmail(account.email)
    setPassword(account.password)
    setError(null)
  }

  const inputBase =
    'block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a2e6e] focus:bg-white focus:ring-2 focus:ring-[#1a2e6e]/10'

  return (
    /*
     * h-screen + overflow-hidden on root → the page itself never scrolls.
     * Left half: fixed, no overflow.
     * Right half: overflow-y-auto → only THIS column scrolls.
     */
    <div className="flex h-screen overflow-hidden bg-[#0a1628]">

      {/* ── Background blobs (decorative) ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#1a2e6e]/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#2ec4b6]/20 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-64 w-64 rounded-full bg-[#1a2e6e]/30 blur-3xl" />
      </div>

      {/* ════════════════════════════════════════
          LEFT PANEL — fixed, never scrolls
      ════════════════════════════════════════ */}
      <div className="relative hidden h-full w-1/2 shrink-0 flex-col justify-between p-14 lg:flex">

        {/* Logo */}
        <img
          src="/Logo-SESAME.png"
          alt="SESAME — School of High-Tech, AI & Management"
          className="w-64 object-contain brightness-0 invert drop-shadow-lg"
        />

        {/* Tagline block */}
        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Gérez vos congés<br />
            <span className="text-[#2ec4b6]">simplement</span> et efficacement.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/50">
            Une plateforme dédiée au personnel administratif, aux enseignants
            et au service des Ressources Humaines de SESAME.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {['Suivi en temps réel', 'Notifications email', 'Gestion RH complète', 'Historique détaillé'].map((f) => (
              <span key={f} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2ec4b6]" />
                {f}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/20">© 2026 SESAME School of High-Tech, AI &amp; Management</p>
      </div>

      {/* ════════════════════════════════════════
          RIGHT PANEL — only this column scrolls
      ════════════════════════════════════════ */}
      <div className="relative flex h-full w-full flex-col overflow-y-auto lg:w-1/2">
        <div className="flex flex-1 items-center justify-center p-6 py-10 lg:p-14">
          <div className="w-full max-w-md">

            {/* Card */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">

              {/* Top accent bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#1a2e6e] via-[#2563eb] to-[#2ec4b6]" />

              <div className="px-8 pb-8 pt-7">

                {/* Mobile logo */}
                <div className="mb-6 flex justify-center lg:hidden">
                  <img src="/Logo-SESAME.png" alt="SESAME" className="h-16 w-auto object-contain" />
                </div>

                {/* Heading */}
                <div className="mb-7">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Bienvenue</h2>
                  <p className="mt-1 text-sm text-slate-500">Connectez-vous à votre espace personnel.</p>
                </div>

                {/* ── Form ── */}
                <form onSubmit={handleSubmit} noValidate className="space-y-4">

                  {/* Email field */}
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Adresse e-mail
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                          <polyline points="22,6 12,13 2,6"/>
                        </svg>
                      </span>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="prenom.nom@universite.fr"
                        className={`${inputBase} pl-10`}
                      />
                    </div>
                  </div>

                  {/* Password field */}
                  <div>
                    <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Mot de passe
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                      </span>
                      <input
                        id="password"
                        type={showPwd ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputBase} pl-10 pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((v) => !v)}
                        className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600"
                        aria-label={showPwd ? 'Masquer' : 'Afficher'}
                      >
                        <EyeIcon open={showPwd} />
                      </button>
                    </div>
                  </div>

                  {/* Error message */}
                  {error && (
                    <div className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                      <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd"/>
                      </svg>
                      {error}
                    </div>
                  )}

                  {/* Forgot password link */}
                  <div className="flex justify-end">
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-slate-500 hover:text-[#1a2e6e] transition-colors"
                    >
                      Mot de passe oublié ?
                    </Link>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative mt-2 flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#1a2e6e] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:bg-[#0f1e4a] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                    {loading ? (
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                      </svg>
                    ) : (
                      <>
                        Se connecter
                        <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                          <polyline points="12 5 19 12 12 19"/>
                        </svg>
                      </>
                    )}
                  </button>
                </form>

                {/* Demo accounts */}
                <div className="mt-7 border-t border-slate-100 pt-6">
                  <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Comptes de démonstration
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {DEMO_ACCOUNTS.map((account) => (
                      <button
                        key={account.email}
                        type="button"
                        onClick={() => fillDemo(account)}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition-all hover:border-[#1a2e6e]/30 hover:bg-white hover:shadow-sm"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1a2e6e] text-xs font-bold text-white">
                          {account.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-700">
                            {account.email.split('@')[0]}
                          </p>
                          <span className={`mt-0.5 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset ${ROLE_COLORS[account.label]}`}>
                            {account.label}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-center text-[11px] text-slate-400">
                    Mot de passe = identifiant court (ex.{' '}
                    <code className="font-mono text-slate-500">jdupont</code>)
                  </p>
                </div>

              </div>
            </div>

            <p className="mt-5 text-center text-xs text-white/25">
              © 2026 SESAME School of High-Tech, AI &amp; Management
            </p>

          </div>
        </div>
      </div>

    </div>
  )
}
