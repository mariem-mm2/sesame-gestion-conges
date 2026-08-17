import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { updateProfil } from '../../api/profil'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/Button'
import { ROLE_LABELS } from '../../lib/roles'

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

const inputCls = 'mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1a2e6e] focus:bg-white focus:ring-2 focus:ring-[#1a2e6e]/10 disabled:cursor-not-allowed disabled:opacity-60'

export default function MonProfil() {
  const { user, login } = useAuth()
  const { addToast } = useToast()

  const [form, setForm] = useState({
    nom: user.nom || '',
    prenom: user.prenom || '',
    email: user.email || '',
  })
  const [pwd, setPwd] = useState({ ancien: '', nouveau: '', confirmer: '' })
  const [showAncien, setShowAncien] = useState(false)
  const [showNouv, setShowNouv] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pwdError, setPwdError] = useState(null)

  const handleSaveInfo = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await updateProfil({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
      })
      // Refresh user in context with new token
      sessionStorage.setItem('conge_auth_user', JSON.stringify(updated))
      addToast('Informations mises à jour.', 'success')
    } catch (err) {
      addToast(err.message || 'Erreur lors de la mise à jour.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleSavePwd = async (e) => {
    e.preventDefault()
    setPwdError(null)
    if (pwd.nouveau !== pwd.confirmer) {
      setPwdError('Les mots de passe ne correspondent pas.')
      return
    }
    if (pwd.nouveau.length < 6) {
      setPwdError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    setSaving(true)
    try {
      await updateProfil({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        ancienMotDePasse: pwd.ancien,
        nouveauMotDePasse: pwd.nouveau,
      })
      setPwd({ ancien: '', nouveau: '', confirmer: '' })
      addToast('Mot de passe modifié avec succès.', 'success')
    } catch (err) {
      setPwdError(err.message || 'Erreur lors du changement de mot de passe.')
    } finally {
      setSaving(false)
    }
  }

  const initials = `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mon profil</h1>
        <p className="mt-1 text-sm text-slate-500">Gérez vos informations personnelles et votre mot de passe.</p>
      </div>

      {/* Avatar + identity card */}
      <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#1a2e6e] text-2xl font-bold text-white shadow">
          {initials}
        </span>
        <div>
          <p className="text-xl font-bold text-slate-900">{user.prenom} {user.nom}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full bg-[#1a2e6e]/10 px-3 py-1 text-xs font-semibold text-[#1a2e6e]">
              {ROLE_LABELS[user.role] || user.role}
            </span>
            {user.departement && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {user.departement}
              </span>
            )}
            {user.matricule && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {user.matricule}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Personal info form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-semibold text-slate-900">Informations personnelles</h2>
        <form onSubmit={handleSaveInfo} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Nom</label>
              <input
                value={form.nom}
                onChange={(e) => setForm(f => ({ ...f, nom: e.target.value }))}
                required
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Prénom</label>
              <input
                value={form.prenom}
                onChange={(e) => setForm(f => ({ ...f, prenom: e.target.value }))}
                required
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Adresse e-mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              required
              className={inputCls}
            />
          </div>
          {/* Read-only fields */}
          {user.fonction && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Fonction</label>
              <input value={user.fonction} disabled className={inputCls} />
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>Enregistrer</Button>
          </div>
        </form>
      </section>

      {/* Password form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-base font-semibold text-slate-900">Changer le mot de passe</h2>
        <p className="mb-5 text-sm text-slate-500">Laissez vide si vous ne souhaitez pas modifier votre mot de passe.</p>
        <form onSubmit={handleSavePwd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Mot de passe actuel</label>
            <div className="relative">
              <input
                type={showAncien ? 'text' : 'password'}
                value={pwd.ancien}
                onChange={(e) => setPwd(p => ({ ...p, ancien: e.target.value }))}
                placeholder="••••••••"
                className={`${inputCls} pr-11`}
              />
              <button type="button" onClick={() => setShowAncien(v => !v)}
                className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600">
                <EyeIcon open={showAncien} />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Nouveau mot de passe</label>
            <div className="relative">
              <input
                type={showNouv ? 'text' : 'password'}
                value={pwd.nouveau}
                onChange={(e) => setPwd(p => ({ ...p, nouveau: e.target.value }))}
                placeholder="Minimum 6 caractères"
                className={`${inputCls} pr-11`}
              />
              <button type="button" onClick={() => setShowNouv(v => !v)}
                className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600">
                <EyeIcon open={showNouv} />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              value={pwd.confirmer}
              onChange={(e) => setPwd(p => ({ ...p, confirmer: e.target.value }))}
              placeholder="••••••••"
              className={inputCls}
            />
          </div>
          {pwdError && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd"/>
              </svg>
              {pwdError}
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={saving} disabled={!pwd.ancien || !pwd.nouveau || !pwd.confirmer}>
              Modifier le mot de passe
            </Button>
          </div>
        </form>
      </section>

      {/* Security info banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <strong>🔒 Sécurité :</strong> Votre session expire automatiquement après 15 minutes d'inactivité.
        Votre mot de passe est stocké de façon chiffrée (BCrypt).
      </div>
    </div>
  )
}
