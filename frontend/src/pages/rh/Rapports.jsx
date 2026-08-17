import { useEffect, useMemo, useState } from 'react'
import { getToutesDemandes } from '../../api/demandes'
import { getEtatConges } from '../../api/soldes'
import Button from '../../components/Button'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { TYPE_LABELS } from '../../lib/labels'
import { formatDate } from '../../lib/format'

const STATUTS_LABELS = { EN_ATTENTE: 'En attente', ACCEPTEE: 'Acceptée', REFUSEE: 'Refusée', ANNULEE: 'Annulée' }

export default function Rapports() {
  const anneeCourante = new Date().getFullYear()
  const [annee, setAnnee] = useState(anneeCourante)
  const [demandes, setDemandes] = useState([])
  const [etat, setEtat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [typeRapport, setTypeRapport] = useState('par-statut')

  const charger = async (a) => {
    setLoading(true); setError(null)
    try {
      const [d, e] = await Promise.all([getToutesDemandes(), getEtatConges(a)])
      setDemandes(d.filter((x) => new Date(x.dateDebut).getFullYear() === a))
      setEtat(e)
    } catch (err) {
      setError(err.message || 'Impossible de charger les données.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { charger(annee) }, [annee])

  const stats = useMemo(() => {
    const parStatut = { EN_ATTENTE: 0, ACCEPTEE: 0, REFUSEE: 0, ANNULEE: 0 }
    const parType = {}
    const parDep = {}
    let totalJours = 0
    for (const d of demandes) {
      parStatut[d.statut] = (parStatut[d.statut] || 0) + 1
      parType[d.type] = (parType[d.type] || 0) + 1
      const dep = d.departement || 'Non renseigné'
      parDep[dep] = (parDep[dep] || 0) + 1
      if (d.statut === 'ACCEPTEE') totalJours += d.nombreJours
    }
    return { parStatut, parType, parDep, totalJours }
  }, [demandes])

  const exporterDemandesCSV = () => {
    const entetes = ['ID', 'Nom', 'Prénom', 'Matricule', 'Département', 'Type', 'Début', 'Fin', 'Durée', 'Statut', 'Commentaire RH']
    const lignes = demandes.map((d) => [
      d.id, d.nom, d.prenom, d.matricule || '', d.departement || '',
      TYPE_LABELS[d.type] || d.type, d.dateDebut, d.dateFin, d.nombreJours,
      STATUTS_LABELS[d.statut] || d.statut, d.commentaireRH || ''
    ])
    telechargerCSV([entetes, ...lignes], `rapport-demandes-${annee}.csv`)
  }

  const exporterSoldesCSV = () => {
    if (!etat) return
    const entetes = ['Nom', 'Prénom', 'Matricule', 'Département', 'Catégorie', 'Droit annuel', 'Reliquat', 'Congés pris', 'En attente', 'Solde']
    const lignes = etat.parUtilisateur.map((l) => [
      l.nom, l.prenom, l.matricule || '', l.departement || '', l.categorie || '',
      l.droitAnnuel, l.reliquat, l.congesConsommes, l.joursEnAttente, l.soldeDisponible
    ])
    telechargerCSV([entetes, ...lignes], `rapport-soldes-${annee}.csv`)
  }

  if (loading) return <Loading label="Chargement des rapports…" />
  if (error) return <ErrorState message={error} onRetry={() => charger(annee)} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rapports</h1>
          <p className="mt-1 text-sm text-slate-500">Synthèse et export des données de congé.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exporterDemandesCSV}>Exporter demandes (CSV)</Button>
          <Button variant="secondary" onClick={exporterSoldesCSV}>Exporter soldes (CSV)</Button>
        </div>
      </div>

      {/* Filters */}
      <section className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Année :
          <input type="number" min={2020} max={2040} value={annee}
            onChange={(e) => setAnnee(Number(e.target.value))}
            className="w-24 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        </label>
        <div className="flex gap-2">
          {[
            { id: 'par-statut', label: 'Par statut' },
            { id: 'par-type', label: 'Par type' },
            { id: 'par-departement', label: 'Par département' },
          ].map((t) => (
            <button key={t.id} onClick={() => setTypeRapport(t.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${typeRapport === t.id ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Total demandes', value: demandes.length, color: 'text-slate-900' },
          { label: 'Acceptées', value: stats.parStatut.ACCEPTEE, color: 'text-emerald-600' },
          { label: 'Refusées', value: stats.parStatut.REFUSEE, color: 'text-red-600' },
          { label: 'Jours validés', value: stats.totalJours, color: 'text-primary-700' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
            <p className={`mt-2 text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Report table */}
      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-700">
            {typeRapport === 'par-statut' ? 'Répartition par statut' :
             typeRapport === 'par-type' ? 'Répartition par type de congé' :
             'Répartition par département'}
          </h2>
        </div>
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Catégorie</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Nombre</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {Object.entries(
              typeRapport === 'par-statut' ? stats.parStatut :
              typeRapport === 'par-type' ? stats.parType :
              stats.parDep
            ).sort((a, b) => b[1] - a[1]).map(([key, count]) => (
              <tr key={key} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-medium text-slate-800">
                  {typeRapport === 'par-statut' ? STATUTS_LABELS[key] || key :
                   typeRapport === 'par-type' ? TYPE_LABELS[key] || key : key}
                </td>
                <td className="px-5 py-3 text-right text-slate-700">{count}</td>
                <td className="px-5 py-3 text-right text-slate-500">
                  {demandes.length > 0 ? Math.round((count / demandes.length) * 100) : 0}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function telechargerCSV(lignes, nom) {
  const csv = '\uFEFF' + lignes
    .map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'))
    .join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = nom; a.click()
  URL.revokeObjectURL(url)
}
