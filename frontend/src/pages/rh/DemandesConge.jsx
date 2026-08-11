import { useEffect, useState } from 'react'
import { getToutesDemandes, getDemandesUtilisateur, validerDemande, refuserDemande } from '../../api/demandes'
import { getSolde } from '../../api/soldes'
import Button from '../../components/Button'
import Table from '../../components/Table'
import StatusBadge from '../../components/StatusBadge'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { formatDate, formatDateTime } from '../../lib/format'
import { TYPE_LABELS } from '../../lib/labels'

const STATUTS = [
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'ACCEPTEE', label: 'Acceptée' },
  { value: 'REFUSEE', label: 'Refusée' },
  { value: 'ANNULEE', label: 'Annulée' }
]

export default function DemandesConge() {
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState(null)

  const [filtres, setFiltres] = useState({
    nom: '',
    matricule: '',
    departement: '',
    type: '',
    statut: '',
    dateDebut: '',
    dateFin: ''
  })

  const [demandeOuverte, setDemandeOuverte] = useState(null)
  const [complements, setComplements] = useState({})

  const charger = async (params) => {
    setLoading(true)
    setError(null)
    try {
      const payload = Object.fromEntries(
        Object.entries(params || filtres).filter(([, value]) => value !== '' && value != null)
      )
      setDemandes(await getToutesDemandes(payload))
    } catch (err) {
      setError(err.message || 'Impossible de charger les demandes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  const afficherToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(null), 4000)
  }

  const surChangementFiltre = (champ, valeur) => {
    setFiltres((anciens) => ({ ...anciens, [champ]: valeur }))
  }

  const appliquerFiltres = () => {
    charger(filtres)
  }

  const reinitialiser = () => {
    const vide = {
      nom: '',
      matricule: '',
      departement: '',
      type: '',
      statut: '',
      dateDebut: '',
      dateFin: ''
    }
    setFiltres(vide)
    charger(vide)
  }

  const fermerModale = () => {
    setDemandeOuverte(null)
  }

  const traiter = async (id, action, commentaire) => {
    try {
      if (action === 'ACCEPTEE') {
        await validerDemande(id, commentaire || 'Validée par les Ressources humaines.')
      } else {
        await refuserDemande(id, commentaire)
      }
      fermerModale()
      afficherToast('La demande a bien été mise à jour.')
      charger()
    } catch (err) {
      afficherToast(err.message || "Une erreur est survenue lors du traitement.")
    }
  }

  const demanderComplement = (commentaire) => {
    setComplements((anciens) => ({ ...anciens, [demandeOuverte.id]: commentaire }))
    const nom = `${demandeOuverte.prenom} ${demandeOuverte.nom}`
    fermerModale()
    afficherToast(`Demande de complément transmise à ${nom} (simulation).`)
  }

  const columns = [
    {
      key: 'employe',
      header: 'Employé',
      render: (demande) => (
        <div>
          <p className="font-medium text-slate-900">
            {demande.prenom} {demande.nom}
          </p>
          <p className="text-xs text-slate-400">{demande.fonction}</p>
        </div>
      )
    },
    {
      key: 'matricule',
      header: 'Matricule',
      render: (demande) => demande.matricule || '—'
    },
    {
      key: 'departement',
      header: 'Département',
      render: (demande) => demande.departement || '—'
    },
    {
      key: 'type',
      header: 'Type',
      render: (demande) => TYPE_LABELS[demande.type] || demande.type
    },
    {
      key: 'periode',
      header: 'Période',
      render: (demande) => `${formatDate(demande.dateDebut)} – ${formatDate(demande.dateFin)}`
    },
    {
      key: 'nombreJours',
      header: 'Durée',
      render: (demande) => `${demande.nombreJours} j`
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (demande) => (
        <div className="flex items-center gap-2">
          <StatusBadge statut={demande.statut} />
          {complements[demande.id] && (
            <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 ring-1 ring-inset ring-primary-200">
              Complément demandé
            </span>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (demande) => (
        <Button variant="secondary" size="sm" onClick={() => setDemandeOuverte(demande)}>
          Voir
        </Button>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Demandes de congé</h1>
        <p className="mt-1 text-sm text-slate-500">
          Consultez, validez ou refusez les demandes de congé de l’établissement.
        </p>
      </div>

      {toast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Nom</span>
            <input
              type="text"
              value={filtres.nom}
              onChange={(e) => surChangementFiltre('nom', e.target.value)}
              placeholder="Ex. Dupont"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Matricule</span>
            <input
              type="text"
              value={filtres.matricule}
              onChange={(e) => surChangementFiltre('matricule', e.target.value)}
              placeholder="Ex. PERS-001"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Département</span>
            <input
              type="text"
              value={filtres.departement}
              onChange={(e) => surChangementFiltre('departement', e.target.value)}
              placeholder="Ex. Informatique"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Type de congé</span>
            <select
              value={filtres.type}
              onChange={(e) => surChangementFiltre('type', e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Tous les types</option>
              {Object.entries(TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Statut</span>
            <select
              value={filtres.statut}
              onChange={(e) => surChangementFiltre('statut', e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Tous les statuts</option>
              {STATUTS.map((statut) => (
                <option key={statut.value} value={statut.value}>
                  {statut.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Début à partir du</span>
            <input
              type="date"
              value={filtres.dateDebut}
              onChange={(e) => surChangementFiltre('dateDebut', e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Fin avant le</span>
            <input
              type="date"
              value={filtres.dateFin}
              onChange={(e) => surChangementFiltre('dateFin', e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <div className="flex items-end gap-2">
            <Button onClick={appliquerFiltres}>Rechercher</Button>
            <Button variant="secondary" onClick={reinitialiser}>
              Réinitialiser
            </Button>
          </div>
        </div>
      </section>

      {error ? (
        <ErrorState message={error} onRetry={() => charger(filtres)} />
      ) : (
        <Table
          columns={columns}
          data={demandes}
          loading={loading}
          emptyMessage="Aucune demande ne correspond aux critères."
        />
      )}

      {demandeOuverte && (
        <ModalDemande
          demande={demandeOuverte}
          onClose={fermerModale}
          onTraiter={traiter}
          onDemanderComplement={demanderComplement}
        />
      )}
    </div>
  )
}

function ModalDemande({ demande, onClose, onTraiter, onDemanderComplement }) {
  const [commentaire, setCommentaire] = useState('')
  const [action, setAction] = useState(null)
  const [traitement, setTraitement] = useState(false)
  const [solde, setSolde] = useState(null)
  const [historique, setHistorique] = useState([])
  const [chargementInfos, setChargementInfos] = useState(true)

  useEffect(() => {
    const annee = new Date(demande.dateDebut).getFullYear()
    setChargementInfos(true)
    Promise.allSettled([
      getSolde(demande.utilisateurId, annee),
      getDemandesUtilisateur(demande.utilisateurId)
    ]).then(([soldeResult, historiqueResult]) => {
      setSolde(soldeResult.status === 'fulfilled' ? soldeResult.value : null)
      setHistorique(
        (historiqueResult.status === 'fulfilled' ? historiqueResult.value : []).sort(
          (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)
        )
      )
      setChargementInfos(false)
    })
  }, [demande])

  const lancer = async (actionChoisie) => {
    if (actionChoisie === 'REFUSEE' && !commentaire.trim()) return
    setAction(actionChoisie)
    setTraitement(true)
    await onTraiter(demande.id, actionChoisie, commentaire.trim() || null)
  }

  const peutRefuser = commentaire.trim().length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Demande n°{demande.id} — {demande.prenom} {demande.nom}
            </h2>
            <p className="text-xs text-slate-400">Déposée le {formatDateTime(demande.dateCreation)}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </header>

        <div className="grid flex-1 gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-2">
          <section className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Détails</h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-slate-500">Type</dt>
              <dd className="text-slate-800">{TYPE_LABELS[demande.type] || demande.type}</dd>
              <dt className="text-slate-500">Période</dt>
              <dd className="text-slate-800">
                {formatDate(demande.dateDebut)} – {formatDate(demande.dateFin)}
              </dd>
              <dt className="text-slate-500">Durée</dt>
              <dd className="text-slate-800">{demande.nombreJours} jour(s)</dd>
              <dt className="text-slate-500">Statut</dt>
              <dd>
                <StatusBadge statut={demande.statut} />
              </dd>
              <dt className="text-slate-500">Motif</dt>
              <dd className="text-slate-800">{demande.motif || '—'}</dd>
              <dt className="text-slate-500">Justificatif</dt>
              <dd className="text-slate-800">{demande.justificatif || 'Aucun'}</dd>
              <dt className="text-slate-500">Commentaire RH</dt>
              <dd className="text-slate-800">{demande.commentaireRH || '—'}</dd>
              {demande.dateTraitement && (
                <>
                  <dt className="text-slate-500">Traitée le</dt>
                  <dd className="text-slate-800">{formatDateTime(demande.dateTraitement)}</dd>
                </>
              )}
            </dl>

            <h3 className="pt-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Traitement
            </h3>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-500">
                Commentaire (obligatoire pour un refus)
              </span>
              <textarea
                value={commentaire}
                onChange={(e) => setCommentaire(e.target.value)}
                rows={3}
                placeholder="Ex. Certificat médical attendu, dates à revoir…"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button
                loading={traitement && action === 'ACCEPTEE'}
                disabled={traitement || demande.statut !== 'EN_ATTENTE'}
                onClick={() => lancer('ACCEPTEE')}
              >
                Accepter
              </Button>
              <Button
                variant="danger"
                loading={traitement && action === 'REFUSEE'}
                disabled={traitement || demande.statut !== 'EN_ATTENTE' || !peutRefuser}
                onClick={() => lancer('REFUSEE')}
              >
                Refuser
              </Button>
              <Button
                variant="secondary"
                disabled={traitement || demande.statut !== 'EN_ATTENTE' || !commentaire.trim()}
                onClick={() => onDemanderComplement(commentaire.trim())}
              >
                Demander un complément
              </Button>
            </div>
            {demande.statut !== 'EN_ATTENTE' && (
              <p className="text-xs text-slate-400">Cette demande a déjà été traitée.</p>
            )}
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Employé
            </h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-slate-500">Matricule</dt>
              <dd className="text-slate-800">{demande.matricule || '—'}</dd>
              <dt className="text-slate-500">Département</dt>
              <dd className="text-slate-800">{demande.departement || '—'}</dd>
              <dt className="text-slate-500">Fonction</dt>
              <dd className="text-slate-800">{demande.fonction || '—'}</dd>
              <dt className="text-slate-500">Solde disponible</dt>
              <dd className="text-slate-800">
                {chargementInfos ? (
                  '…'
                ) : solde ? (
                  <span className={solde.soldeDisponible < 0 ? 'font-semibold text-red-600' : 'font-semibold text-emerald-600'}>
                    {solde.soldeDisponible} j
                  </span>
                ) : (
                  '—'
                )}
              </dd>
            </dl>

            <h3 className="pt-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Historique des demandes
            </h3>
            {chargementInfos ? (
              <Loading label="Chargement de l’historique…" />
            ) : historique.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune demande précédente.</p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {historique.slice(0, 5).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-800">
                        {TYPE_LABELS[d.type] || d.type} · {formatDate(d.dateDebut)}
                      </p>
                      <p className="text-xs text-slate-400">{d.nombreJours} jour(s)</p>
                    </div>
                    <StatusBadge statut={d.statut} />
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
              « Demander un complément » envoie une relance à l’employé afin qu’il fournisse les
              pièces manquantes. Cette action est simulée dans le prototype.
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
