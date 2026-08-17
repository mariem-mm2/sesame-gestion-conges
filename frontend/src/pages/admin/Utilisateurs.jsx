import { useEffect, useMemo, useState } from 'react'
import { getTousUtilisateurs, creerUtilisateur, modifierUtilisateurAdmin, toggleStatutAdmin } from '../../api/utilisateurs'
import Button from '../../components/Button'
import Table from '../../components/Table'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { formatDate } from '../../lib/format'
import { ROLE_LABELS } from '../../lib/roles'
import { useToast } from '../../context/ToastContext'

const STATUT_STYLES = {
  ACTIF:   'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  INACTIF: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-300'
}

const ROLES = ['PERSONNEL', 'ENSEIGNANT', 'RH', 'ADMIN']
const EMPTY_FORM = { identifiant: '', nom: '', prenom: '', email: '', role: 'PERSONNEL', matricule: '', departement: '', fonction: '', dateRecrutement: '' }

export default function Utilisateurs() {
  const { addToast } = useToast()
  const [utilisateurs, setUtilisateurs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recherche, setRecherche] = useState('')
  const [roleFiltre, setRoleFiltre] = useState('')
  const [modal, setModal] = useState(null) // null | { mode: 'create' | 'edit', data? }

  const charger = async () => {
    setLoading(true); setError(null)
    try { setUtilisateurs(await getTousUtilisateurs()) }
    catch (err) { setError(err.message || 'Impossible de charger les utilisateurs.') }
    finally { setLoading(false) }
  }

  useEffect(() => { charger() }, [])

  const filtre = useMemo(() => {
    const terme = recherche.trim().toLowerCase()
    return utilisateurs.filter((u) => {
      const matchR = !terme || `${u.nom} ${u.prenom} ${u.identifiant} ${u.email}`.toLowerCase().includes(terme)
      const matchRole = !roleFiltre || u.role === roleFiltre
      return matchR && matchRole
    })
  }, [utilisateurs, recherche, roleFiltre])

  const handleToggle = async (id) => {
    try {
      const updated = await toggleStatutAdmin(id)
      setUtilisateurs((prev) => prev.map((u) => u.id === id ? updated : u))
      addToast('Statut mis à jour.', 'success')
    } catch (err) { addToast(err.message || 'Erreur.', 'error') }
  }

  const handleSave = async (form, editId) => {
    try {
      if (editId) {
        const updated = await modifierUtilisateurAdmin(editId, form)
        setUtilisateurs((prev) => prev.map((u) => u.id === editId ? updated : u))
        addToast('Utilisateur modifié.', 'success')
      } else {
        const created = await creerUtilisateur(form)
        setUtilisateurs((prev) => [...prev, created])
        addToast('Utilisateur créé.', 'success')
      }
      setModal(null)
    } catch (err) { addToast(err.message || 'Erreur.', 'error') }
  }

  const columns = [
    {
      key: 'nom',
      header: 'Utilisateur',
      render: (u) => (
        <div>
          <p className="font-medium text-slate-900">{u.nom} {u.prenom}</p>
          <p className="text-xs text-slate-400">{u.identifiant} · {u.email}</p>
        </div>
      )
    },
    { key: 'role', header: 'Rôle', render: (u) => ROLE_LABELS[u.role] || u.role },
    { key: 'departement', header: 'Département', render: (u) => u.departement || '—' },
    { key: 'dateRecrutement', header: 'Recrutement', render: (u) => u.dateRecrutement ? formatDate(u.dateRecrutement) : '—' },
    {
      key: 'statut',
      header: 'Statut',
      render: (u) => (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUT_STYLES[u.statut] || STATUT_STYLES.INACTIF}`}>
          {u.statut === 'ACTIF' ? 'Actif' : 'Inactif'}
        </span>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (u) => (
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setModal({ mode: 'edit', data: u })}>Modifier</Button>
          <Button variant={u.statut === 'ACTIF' ? 'danger' : 'secondary'} size="sm" onClick={() => handleToggle(u.id)}>
            {u.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
          </Button>
        </div>
      )
    }
  ]

  if (error) return <ErrorState message={error} onRetry={charger} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des utilisateurs</h1>
          <p className="mt-1 text-sm text-slate-500">Créer, modifier et gérer tous les comptes de la plateforme.</p>
        </div>
        <Button onClick={() => setModal({ mode: 'create' })}>+ Nouvel utilisateur</Button>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <input
            type="text" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom, identifiant, email…"
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <select value={roleFiltre} onChange={(e) => setRoleFiltre(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
            <option value="">Tous les rôles</option>
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>)}
          </select>
          <span className="flex items-center text-sm text-slate-400">{filtre.length} utilisateur(s)</span>
        </div>
      </section>

      <Table columns={columns} data={filtre} loading={loading} emptyMessage="Aucun utilisateur trouvé." />

      {modal && (
        <UtilisateurModal
          mode={modal.mode}
          initial={modal.data}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

function UtilisateurModal({ mode, initial, onClose, onSave }) {
  const [form, setForm] = useState(initial ? {
    nom: initial.nom, prenom: initial.prenom, email: initial.email,
    matricule: initial.matricule || '', departement: initial.departement || '',
    fonction: initial.fonction || ''
  } : EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const inputCls = 'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500'
  const isCreate = mode === 'create'

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError(null)
    try { await onSave(form, initial?.id) }
    catch (err) { setError(err.message || 'Erreur.') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {isCreate ? 'Nouvel utilisateur' : 'Modifier l\'utilisateur'}
          </h2>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-slate-100">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </header>
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Nom</label>
              <input required className={inputCls} value={form.nom} onChange={(e) => setForm(f => ({...f, nom: e.target.value}))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Prénom</label>
              <input required className={inputCls} value={form.prenom} onChange={(e) => setForm(f => ({...f, prenom: e.target.value}))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Email</label>
            <input required type="email" className={inputCls} value={form.email} onChange={(e) => setForm(f => ({...f, email: e.target.value}))} />
          </div>
          {isCreate && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600">Identifiant</label>
                <input required className={inputCls} value={form.identifiant} onChange={(e) => setForm(f => ({...f, identifiant: e.target.value}))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Rôle</label>
                <select className={inputCls} value={form.role} onChange={(e) => setForm(f => ({...f, role: e.target.value}))}>
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>)}
                </select>
              </div>
            </>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">Matricule</label>
              <input className={inputCls} value={form.matricule} onChange={(e) => setForm(f => ({...f, matricule: e.target.value}))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Département</label>
              <input className={inputCls} value={form.departement} onChange={(e) => setForm(f => ({...f, departement: e.target.value}))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Fonction</label>
            <input className={inputCls} value={form.fonction} onChange={(e) => setForm(f => ({...f, fonction: e.target.value}))} />
          </div>
          {isCreate && (
            <div>
              <label className="block text-xs font-medium text-slate-600">Date de recrutement</label>
              <input type="date" className={inputCls} value={form.dateRecrutement} onChange={(e) => setForm(f => ({...f, dateRecrutement: e.target.value}))} />
            </div>
          )}
          {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>Annuler</Button>
            <Button type="submit" loading={saving}>{isCreate ? 'Créer' : 'Enregistrer'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
