import { useEffect, useMemo, useState } from 'react'
import { getEtatConges } from '../../api/soldes'
import Button from '../../components/Button'
import Table from '../../components/Table'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'

const COLONNES_TRIABLES = {
  employe: 'nom',
  matricule: 'matricule',
  departement: 'departement',
  categorie: 'categorie',
  droitAnnuel: 'droitAnnuel',
  reliquat: 'reliquat',
  congesConsommes: 'congesConsommes',
  joursEnAttente: 'joursEnAttente',
  soldeDisponible: 'soldeDisponible'
}

export default function EtatConges() {
  const anneeCourante = new Date().getFullYear()
  const [annee, setAnnee] = useState(anneeCourante)
  const [etat, setEtat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [recherche, setRecherche] = useState('')
  const [departement, setDepartement] = useState('')
  const [categorie, setCategorie] = useState('')

  const [triCle, setTriCle] = useState('nom')
  const [triSens, setTriSens] = useState('asc')

  const charger = async (anneeChoisie) => {
    setLoading(true)
    setError(null)
    try {
      setEtat(await getEtatConges(anneeChoisie))
    } catch (err) {
      setError(err.message || 'Impossible de charger l’état des congés.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    charger(annee)
  }, [annee])

  const departements = useMemo(() => {
    if (!etat) return []
    const ensemble = new Set(etat.parUtilisateur.map((l) => l.departement).filter(Boolean))
    return [...ensemble].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [etat])

  const lignesFiltrees = useMemo(() => {
    if (!etat) return []
    const terme = recherche.trim().toLowerCase()
    const lignes = etat.parUtilisateur.filter((l) => {
      const correspondRecherche =
        !terme ||
        `${l.nom} ${l.prenom}`.toLowerCase().includes(terme) ||
        (l.matricule || '').toLowerCase().includes(terme)
      const correspondDepartement = !departement || l.departement === departement
      const correspondCategorie = !categorie || l.categorie === categorie
      return correspondRecherche && correspondDepartement && correspondCategorie
    })

    const cle = COLONNES_TRIABLES[triCle] || 'nom'
    const multiplier = triSens === 'asc' ? 1 : -1
    lignes.sort((a, b) => {
      const va = a[cle]
      const vb = b[cle]
      if (va == null && vb == null) return 0
      if (va == null) return -1 * multiplier
      if (vb == null) return 1 * multiplier
      if (typeof va === 'string') return va.localeCompare(vb, 'fr') * multiplier
      return (va - vb) * multiplier
    })
    return lignes
  }, [etat, recherche, departement, categorie, triCle, triSens])

  const totaux = useMemo(() => {
    return lignesFiltrees.reduce(
      (acc, l) => ({
        droitAnnuel: acc.droitAnnuel + l.droitAnnuel,
        reliquat: acc.reliquat + l.reliquat,
        congesConsommes: acc.congesConsommes + l.congesConsommes,
        joursEnAttente: acc.joursEnAttente + l.joursEnAttente,
        soldeDisponible: acc.soldeDisponible + l.soldeDisponible
      }),
      { droitAnnuel: 0, reliquat: 0, congesConsommes: 0, joursEnAttente: 0, soldeDisponible: 0 }
    )
  }, [lignesFiltrees])

  const trier = (cle) => {
    if (triCle === cle) {
      setTriSens((sens) => (sens === 'asc' ? 'desc' : 'asc'))
    } else {
      setTriCle(cle)
      setTriSens('asc')
    }
  }

  const exporterCSV = () => {
    const entetes = [
      'Employé',
      'Matricule',
      'Département',
      'Fonction',
      'Catégorie',
      'Droit annuel',
      'Reliquat',
      'Congés pris',
      'En attente (j)',
      'Solde disponible'
    ]
    const lignes = lignesFiltrees.map((l) => [
      `${l.nom} ${l.prenom}`,
      l.matricule || '',
      l.departement || '',
      l.fonction || '',
      l.categorie || '',
      l.droitAnnuel,
      l.reliquat,
      l.congesConsommes,
      l.joursEnAttente,
      l.soldeDisponible
    ])
    const csv =
      '\uFEFF' +
      [entetes, ...lignes]
        .map((ligne) => ligne.map((valeur) => `"${String(valeur).replace(/"/g, '""')}"`).join(';'))
        .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const lien = document.createElement('a')
    lien.href = url
    lien.download = `etat-conges-${annee}.csv`
    lien.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <Loading label="Chargement de l’état des congés…" />
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => charger(annee)} />
  }

  const boutonTri = (cle, libelle) => (
    <button
      onClick={() => trier(cle)}
      className="inline-flex items-center gap-1 hover:text-slate-900"
      title={`Trier par ${libelle}`}
    >
      {libelle}
      {triCle === cle && (
        <svg
          className={`h-3 w-3 ${triSens === 'asc' ? '' : 'rotate-180'}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  )

  const columns = [
    {
      key: 'employe',
      header: boutonTri('employe', 'Employé'),
      render: (ligne) => (
        <div>
          <p className="font-medium text-slate-900">
            {ligne.nom} {ligne.prenom}
          </p>
          <p className="text-xs text-slate-400">{ligne.fonction}</p>
        </div>
      )
    },
    {
      key: 'matricule',
      header: boutonTri('matricule', 'Matricule'),
      render: (ligne) => ligne.matricule || '—'
    },
    {
      key: 'departement',
      header: boutonTri('departement', 'Département'),
      render: (ligne) => ligne.departement || '—'
    },
    {
      key: 'categorie',
      header: boutonTri('categorie', 'Catégorie'),
      render: (ligne) => ligne.categorie || '—'
    },
    {
      key: 'droitAnnuel',
      header: boutonTri('droitAnnuel', 'Droit annuel'),
      render: (ligne) => ligne.droitAnnuel
    },
    {
      key: 'reliquat',
      header: boutonTri('reliquat', 'Reliquat'),
      render: (ligne) => ligne.reliquat
    },
    {
      key: 'congesConsommes',
      header: boutonTri('congesConsommes', 'Congés pris'),
      render: (ligne) => ligne.congesConsommes
    },
    {
      key: 'joursEnAttente',
      header: boutonTri('joursEnAttente', 'En attente'),
      render: (ligne) => ligne.joursEnAttente
    },
    {
      key: 'soldeDisponible',
      header: boutonTri('soldeDisponible', 'Solde disponible'),
      render: (ligne) => (
        <span className={ligne.soldeDisponible < 0 ? 'font-semibold text-red-600' : 'font-semibold text-emerald-600'}>
          {ligne.soldeDisponible}
        </span>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">État des congés</h1>
          <p className="mt-1 text-sm text-slate-500">
            Soldes et consommations des personnels pour l’année {etat.annee}.
          </p>
        </div>
        <Button variant="secondary" onClick={exporterCSV}>
          Exporter en CSV
        </Button>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Année</span>
            <input
              type="number"
              min={2020}
              max={2040}
              value={annee}
              onChange={(e) => {
                const valeur = Number(e.target.value)
                if (!Number.isNaN(valeur) && valeur > 0) setAnnee(valeur)
              }}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Recherche</span>
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Nom, prénom, matricule…"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Département</span>
            <select
              value={departement}
              onChange={(e) => setDepartement(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Tous</option>
              {departements.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-500">Catégorie</span>
            <select
              value={categorie}
              onChange={(e) => setCategorie(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Toutes</option>
              <option value="Personnel">Personnel</option>
              <option value="Enseignant">Enseignant</option>
            </select>
          </label>
          <div className="flex items-end">
            <p className="text-xs text-slate-400">
              {lignesFiltrees.length} personne(s) affichée(s) · {etat.totalDemandes} demande(s) sur
              l’année
            </p>
          </div>
        </div>
      </section>

      <Table
        columns={columns}
        data={lignesFiltrees}
        emptyMessage="Aucun personnel ne correspond aux critères."
      />

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="font-semibold text-slate-700">Totaux ({lignesFiltrees.length} personne(s))</span>
          <div className="flex gap-8 text-slate-600">
            <span>
              Droit annuel : <strong className="text-slate-900">{totaux.droitAnnuel}</strong>
            </span>
            <span>
              Reliquat : <strong className="text-slate-900">{totaux.reliquat}</strong>
            </span>
            <span>
              Congés pris : <strong className="text-slate-900">{totaux.congesConsommes}</strong>
            </span>
            <span>
              En attente : <strong className="text-slate-900">{totaux.joursEnAttente}</strong>
            </span>
            <span>
              Solde disponible :{' '}
              <strong className={totaux.soldeDisponible < 0 ? 'text-red-600' : 'text-emerald-600'}>
                {totaux.soldeDisponible}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
