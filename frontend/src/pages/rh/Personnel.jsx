import { useEffect, useMemo, useState } from 'react'
import { getPersonnel, getEnseignants, modifierUtilisateurRH, toggleStatutRH } from '../../api/utilisateurs'
import { getDemandesUtilisateur } from '../../api/demandes'
import { getSolde } from '../../api/soldes'
import Button from '../../components/Button'
import Table from '../../components/Table'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../lib/format'
import { useToast } from '../../context/ToastContext'

const STATUT_STYLES = {
  ACTIF:   'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  INACTIF: 'bg-slate-100 text-slate-600 ring-1 ring-slate-300'
}

export default function PersonnelPage({ categorie = 'personnel' }) {
  const { addToast } = useToast()
  const [donnees, setDonnees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recherche, setRecherche] = useState('')
  const [departement, setDepartement] = useState('')
  const [ficheOuverte, setFicheOuverte] = useState(null)

  const titre = categorie === 'enseignant' ? 'Enseignants' : 'Personnel administratif'
  const charger = async () => {
    setLoading(true); setError(null)
    try {
      setDonnees(categorie === 'enseignant' ? await getEnseignants() : await getPersonnel())
    } catch (err) {
      setError(err.message || 'Impossible de charger les données.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { charger() }, [categorie])

  const departements = useMemo(() => {
    const s = new Set(donnees.map((d) => d.departement).filter(Boolean))
    return [...s].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [donnees])

  const filtre = useMemo(() => {
    const terme = recherche.trim().toLowerCase()
    return donnees.filter((d) => {
      const matchRecherche = !terme ||
        `${d.nom} ${d.prenom}`.toLowerCase().includes(terme) ||
        (d.matricule || '').toLowerCase().includes(terme) ||
        (d.email || '').toLowerCase().includes(terme)
      const matchDep = !departement || d.departement === departement
      return matchRecherche && matchDep
    })
  }, [donnees, recherche, departement])

  const handleToggle = async (id) => {
    try {
      const updated = await toggleStatutRH(id)
      setDonnees((prev) => prev.map((d) => d.id === id ? updated : d))
      addToast('Statut mis à jour.', 'success')
    } catch (err) {
      addToast(err.message || 'Erreur lors de la mise à jour.', 'error')
    }
  }

  const columns = [
    {
      key: 'employe',
      header: 'Nom',
      render: (u) => (
        <div>
          <p className="font-medium text-slate-900">{u.nom} {u.prenom}</p>
          <p className="text-xs text-slate-400">{u.email}</p>
        </div>
      )
    },
    { key: 'matricule', header: 'Matricule', render: (u) => u.matricule || '—' },
    { key: 'departement', header: 'Département', render: (u) => u.departement || '—' },
    { key: 'fonction', header: 'Fonction', render: (u) => u.fonction || '—' },
    {
      key: 'dateRecrutement',
      header: 'Recrutement',
      render: (u) => u.dateRecrutement ? formatDate(u.dateRecrutement) : '—'
    },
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
          <Button variant="secondary" size="sm" onClick={() => setFicheOuverte(u)}>Fiche</Button>
          <Button
            variant={u.statut === 'ACTIF' ? 'danger' : 'secondary'}
            size="sm"
            onClick={() => handleToggle(u.id)}
          >
            {u.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
          </Button>
        </div>
      )
    }
  ]

  if (error) return <ErrorState message={error} onRetry={charger} />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{titre}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gestion et consultation des fiches individuelles.
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom, matricule, email…"
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <select
            value={departement}
            onChange={(e) => setDepartement(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Tous les départements</option>
            {departements.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <span className="flex items-center text-sm text-slate-400">{filtre.length} résultat(s)</span>
        </div>
      </section>

      <Table columns={columns} data={filtre} loading={loading} emptyMessage="Aucun résultat." />

      {ficheOuverte && (
        <FicheModal
          utilisateur={ficheOuverte}
          onClose={() => setFicheOuverte(null)}
          onSave={async (id, payload) => {
            const updated = await modifierUtilisateurRH(id, payload)
            setDonnees((prev) => prev.map((d) => d.id === id ? updated : d))
            setFicheOuverte(updated)
            addToast('Informations mises à jour.', 'success')
          }}
        />
      )}
    </div>
  )
}

function FicheModal({ utilisateur, onClose, onSave }) {
  const [solde, setSolde] = useState(null)
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const annee = new Date().getFullYear()
  const [form, setForm] = useState({
    nom: utilisateur.nom, prenom: utilisateur.prenom, email: utilisateur.email,
    matricule: utilisateur.matricule || '', departement: utilisateur.departement || '',
    fonction: utilisateur.fonction || ''
  })

  useEffect(() => {
    setLoading(true)
    Promise.allSettled([
      getSolde(utilisateur.id, annee),
      getDemandesUtilisateur(utilisateur.id)
    ]).then(([s, d]) => {
      setSolde(s.status === 'fulfilled' ? s.value : null)
      setDemandes(d.status === 'fulfilled' ? d.value : [])
      setLoading(false)
    })
  }, [utilisateur.id])

  const handleSave = async () => {
    setSaving(true)
    try { await onSave(utilisateur.id, form); setEditMode(false) }
    finally { setSaving(false) }
  }

  const inputCls = 'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {utilisateur.prenom} {utilisateur.nom}
            </h2>
            <p className="text-xs text-slate-400">{utilisateur.fonction} · {utilisateur.departement}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditMode(!editMode)}>
              {editMode ? 'Annuler' : 'Modifier'}
            </Button>
            <button onClick={onClose} aria-label="Fermer" className="rounded-md p-1 text-slate-400 hover:bg-slate-100">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        </header>

        <div className="grid flex-1 gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-2">
          {/* Left: Info */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Informations personnelles</h3>
            {editMode ? (
              <div className="space-y-3">
                {[['nom','Nom'], ['prenom','Prénom'], ['email','Email'], ['matricule','Matricule'], ['departement','Département'], ['fonction','Fonction']].map(([k, label]) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-500">{label}</label>
                    <input className={inputCls} value={form[k]} onChange={(e) => setForm(f => ({...f, [k]: e.target.value}))} />
                  </div>
                ))}
                <Button loading={saving} onClick={handleSave}>Enregistrer</Button>
              </div>
            ) : (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                {[
                  ['Matricule', utilisateur.matricule || '—'],
                  ['Email', utilisateur.email],
                  ['Département', utilisateur.departement || '—'],
                  ['Fonction', utilisateur.fonction || '—'],
                  ['Recrutement', utilisateur.dateRecrutement ? formatDate(utilisateur.dateRecrutement) : '—'],
                  ['Statut', utilisateur.statut === 'ACTIF' ? 'Actif' : 'Inactif'],
                  ['Rôle', utilisateur.categorie || utilisateur.role]
                ].map(([label, val]) => (
                  <>
                    <dt key={label + '-dt'} className="text-slate-500">{label}</dt>
                    <dd key={label + '-dd'} className="font-medium text-slate-800">{val}</dd>
                  </>
                ))}
              </dl>
            )}

            <h3 className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Situation des congés {annee}</h3>
            {loading ? <p className="text-sm text-slate-400">Chargement…</p> : solde ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                {[
                  ['Droit annuel', solde.droitAnnuel + ' j'],
                  ['Reliquat', solde.reliquat + ' j'],
                  ['Total disponible', (solde.droitAnnuel + solde.reliquat) + ' j'],
                  ['Congés pris', solde.congesConsommes + ' j'],
                  ['Solde restant', solde.soldeDisponible + ' j']
                ].map(([l, v]) => (
                  <>
                    <dt key={l+'-dt'} className="text-slate-500">{l}</dt>
                    <dd key={l+'-dd'} className="font-medium text-slate-800">{v}</dd>
                  </>
                ))}
              </dl>
            ) : <p className="text-sm text-slate-400">Solde non disponible.</p>}
          </section>

          {/* Right: History */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Historique des demandes ({demandes.length})
            </h3>
            {loading ? (
              <p className="text-sm text-slate-400">Chargement…</p>
            ) : demandes.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune demande.</p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 max-h-72 overflow-y-auto">
                {[...demandes].sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-800">{d.type.replace('CONGE_', 'Congé ').toLowerCase().replace(/^\w/, c => c.toUpperCase())}</p>
                      <p className="text-xs text-slate-400">{formatDate(d.dateDebut)} — {d.nombreJours} j</p>
                    </div>
                    <StatusBadge statut={d.statut} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
