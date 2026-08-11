import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/Button'
import { DEFAULT_HOME } from '../../lib/roles'

const DEMO_ACCOUNTS = [
  { identifiant: 'jdupont', label: 'Personnel' },
  { identifiant: 'pdurand', label: 'Enseignant' },
  { identifiant: 'rh1', label: 'RH' },
  { identifiant: 'admin1', label: 'Admin' }
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [identifiant, setIdentifiant] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to={DEFAULT_HOME[user.role] || '/login'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!identifiant.trim()) {
      setError('Veuillez saisir votre identifiant.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await login(identifiant.trim())
      navigate(DEFAULT_HOME[data.role] || '/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Connexion impossible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900 px-4 py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-primary-900 p-10 text-white md:flex">
          <div>
            <div className="text-xl font-bold tracking-tight">Université</div>
            <div className="text-sm text-primary-300">Plateforme de gestion des congés</div>
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-snug">
              Gérez vos congés simplement, où que vous soyez.
            </h1>
            <p className="mt-3 text-sm text-primary-200">
              Personnel administratif, enseignants, ressources humaines et administrateurs
              disposent d’un espace adapté à leur rôle.
            </p>
          </div>
          <div className="text-xs text-primary-300">© 2026 Université — Prototype</div>
        </div>

        <div className="p-8 sm:p-10">
          <div className="mb-8 md:hidden">
            <div className="text-xl font-bold tracking-tight text-primary-800">Université</div>
            <div className="text-sm text-slate-500">Gestion des congés</div>
          </div>

          <h2 className="text-xl font-semibold text-slate-900">Connexion</h2>
          <p className="mt-1 text-sm text-slate-500">
            Saisissez votre identifiant universitaire pour continuer.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="identifiant" className="block text-sm font-medium text-slate-700">
                Identifiant
              </label>
              <input
                id="identifiant"
                name="identifiant"
                type="text"
                autoComplete="username"
                value={identifiant}
                onChange={(event) => setIdentifiant(event.target.value)}
                placeholder="ex. jdupont"
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>

            {error && (
              <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Se connecter
            </Button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Comptes de démonstration
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.identifiant}
                  type="button"
                  onClick={() => {
                    setIdentifiant(account.identifiant)
                    setError(null)
                  }}
                  className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  {account.identifiant} · {account.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
