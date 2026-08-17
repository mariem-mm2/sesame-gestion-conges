import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'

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

const inputCls = 'block w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a2e6e] focus:bg-white focus:ring-2 focus:ring-[#1a2e6e]/10'

export default function ResetPassword() {
  const [searchParams]            = useSearchParams()
  const navigate                  = useNavigate()
  const token                     = searchParams.get('token') || ''

  const [pwd, setPwd]             = useState('')
  const [confirm, setConfirm]     = useState('')
  const [showPwd, setShowPwd]     = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [success, setSuccess]     = useState(false)
  const [error, setError]         = useState(null)

  // Token manquant
  if (!token) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a1628] px-4">
        <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <svg className="h-8 w-8 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Lien invalide</h2>
          <p className="mt-2 text-sm text-slate-500">Ce lien de réinitialisation est invalide ou manquant.</p>
          <Link to="/forgot-password" className="mt-6 block w-full rounded-xl bg-[#1a2e6e] py-3 text-sm font-semibold text-white text-center transition hover:bg-[#0f1e4a]">
            Faire une nouvelle demande
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (pwd.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères.'); return }
    if (pwd !== confirm) { setError('Les mots de passe ne correspondent pas.'); return }
    setLoading(true)
    try {
      await axiosClient.post('/auth/reset-password', { token, nouveauMotDePasse: pwd })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  // Strength indicator
  const strength = pwd.length === 0 ? 0 : pwd.length < 6 ? 1 : pwd.length < 10 ? 2 : /[A-Z]/.test(pwd) && /[0-9]/.test(pwd) ? 4 : 3
  const strengthConfig = [
    null,
    { label: 'Trop court',  color: 'bg-red-400',    width: 'w-1/4' },
    { label: 'Faible',      color: 'bg-orange-400',  width: 'w-2/4' },
    { label: 'Moyen',       color: 'bg-amber-400',   width: 'w-3/4' },
    { label: 'Fort',        color: 'bg-emerald-500', width: 'w-full' },
  ]

  return (
    <div className="flex h-screen items-center justify-center bg-[#0a1628] px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#1a2e6e]/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#2ec4b6]/20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#1a2e6e] via-[#2563eb] to-[#2ec4b6]" />

          <div className="px-8 pb-8 pt-7">
            <div className="mb-6 flex justify-center">
              <img src="/Logo-SESAME.png" alt="SESAME" className="h-14 w-auto object-contain" />
            </div>

            {success ? (
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="h-8 w-8 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">Mot de passe modifié !</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Votre mot de passe a été réinitialisé avec succès.<br/>
                  Vous allez être redirigé vers la connexion…
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="h-1 w-48 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full animate-[width_3s_linear] w-0 bg-[#2ec4b6] transition-all duration-[3000ms]" style={{width:'100%'}} />
                  </div>
                </div>
                <Link to="/login" className="mt-4 block text-sm font-medium text-[#1a2e6e] hover:underline">
                  Se connecter maintenant →
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    Nouveau mot de passe
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Choisissez un mot de passe sécurisé d'au moins 6 caractères.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* New password */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Nouveau mot de passe
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                      </span>
                      <input
                        type={showPwd ? 'text' : 'password'}
                        value={pwd}
                        onChange={(e) => setPwd(e.target.value)}
                        placeholder="Minimum 6 caractères"
                        className={inputCls}
                      />
                      <button type="button" onClick={() => setShowPwd(v => !v)}
                        className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600">
                        <EyeIcon open={showPwd} />
                      </button>
                    </div>
                    {/* Strength bar */}
                    {pwd.length > 0 && (
                      <div className="mt-2">
                        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className={`h-full rounded-full transition-all duration-300 ${strengthConfig[strength]?.color} ${strengthConfig[strength]?.width}`} />
                        </div>
                        <p className={`mt-1 text-xs font-medium ${strength <= 1 ? 'text-red-500' : strength === 2 ? 'text-orange-500' : strength === 3 ? 'text-amber-500' : 'text-emerald-500'}`}>
                          {strengthConfig[strength]?.label}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Confirmer le mot de passe
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                      </span>
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="••••••••"
                        className={inputCls}
                      />
                      <button type="button" onClick={() => setShowConfirm(v => !v)}
                        className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600">
                        <EyeIcon open={showConfirm} />
                      </button>
                    </div>
                    {/* Match indicator */}
                    {confirm.length > 0 && (
                      <p className={`mt-1 text-xs font-medium ${pwd === confirm ? 'text-emerald-600' : 'text-red-500'}`}>
                        {pwd === confirm ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas'}
                      </p>
                    )}
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd"/>
                      </svg>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || pwd !== confirm || pwd.length < 6}
                    className="group relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#1a2e6e] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#0f1e4a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                    {loading ? (
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                      </svg>
                    ) : 'Réinitialiser le mot de passe'}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                  <Link to="/login" className="font-medium text-[#1a2e6e] hover:text-[#0f1e4a]">
                    ← Retour à la connexion
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-white/25">
          © 2026 SESAME School of High-Tech, AI &amp; Management
        </p>
      </div>
    </div>
  )
}
