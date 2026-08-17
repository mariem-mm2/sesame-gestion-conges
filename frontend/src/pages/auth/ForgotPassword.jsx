import { useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../../api/axiosClient'

export default function ForgotPassword() {
  const [email, setEmail]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Veuillez saisir votre adresse e-mail.'); return }
    setLoading(true); setError(null)
    try {
      await axiosClient.post('/auth/forgot-password', { email: email.trim() })
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-[#0a1628] px-4">
      {/* Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#1a2e6e]/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#2ec4b6]/20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
          {/* Accent bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#1a2e6e] via-[#2563eb] to-[#2ec4b6]" />

          <div className="px-8 pb-8 pt-7">
            {/* Logo */}
            <div className="mb-6 flex justify-center">
              <img src="/Logo-SESAME.png" alt="SESAME" className="h-14 w-auto object-contain" />
            </div>

            {success ? (
              /* ── Success state ── */
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="h-8 w-8 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/>
                  </svg>
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">Email envoyé !</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Si un compte correspond à <strong>{email}</strong>, vous recevrez un lien
                  de réinitialisation dans quelques instants.
                </p>
                <p className="mt-1 text-xs text-slate-400">Pensez à vérifier vos spams.</p>
                <Link
                  to="/login"
                  className="mt-6 block w-full rounded-xl bg-[#1a2e6e] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#0f1e4a]"
                >
                  Retour à la connexion
                </Link>
              </div>
            ) : (
              /* ── Form ── */
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    Mot de passe oublié ?
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Saisissez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a2e6e] focus:bg-white focus:ring-2 focus:ring-[#1a2e6e]/10"
                      />
                    </div>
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
                    disabled={loading}
                    className="group relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#1a2e6e] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#0f1e4a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                    {loading ? (
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                      </svg>
                    ) : 'Envoyer le lien de réinitialisation'}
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
