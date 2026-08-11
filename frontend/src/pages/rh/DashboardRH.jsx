import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { getToutesDemandes } from '../../api/demandes'
import { getEtatConges } from '../../api/soldes'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { TYPE_LABELS } from '../../lib/labels'

const PALETTE = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#64748b']
const STATUT_COULEURS = {
  'En attente': '#f59e0b',
  Acceptées: '#10b981',
  Refusées: '#ef4444'
}

export default function DashboardRH() {
  const annee = new Date().getFullYear()
  const [demandes, setDemandes] = useState([])
  const [etat, setEtat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [demandesData, etatData] = await Promise.all([
        getToutesDemandes(),
        getEtatConges(annee)
      ])
      setDemandes(demandesData)
      setEtat(etatData)
    } catch (err) {
      setError(err.message || 'Impossible de charger le tableau de bord.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const { personnesEnConge, demandesParDepartement, repartitionParType } = useMemo(() => {
    const aujourdHuiISO = new Date().toISOString().slice(0, 10)
    const deLAnnee = demandes.filter((d) => new Date(d.dateDebut).getFullYear() === annee)

    const personnesEnConge = new Set(
      deLAnnee
        .filter(
          (d) => d.statut === 'ACCEPTEE' && d.dateDebut <= aujourdHuiISO && d.dateFin >= aujourdHuiISO
        )
        .map((d) => d.utilisateurId)
    ).size

    const parDepartement = new Map()
    const parType = new Map()
    for (const d of deLAnnee) {
      const departement = d.departement || 'Non renseigné'
      if (!parDepartement.has(departement)) {
        parDepartement.set(departement, {
          departement,
          'En attente': 0,
          Acceptées: 0,
          Refusées: 0
        })
      }
      const ligne = parDepartement.get(departement)
      if (d.statut === 'EN_ATTENTE') ligne['En attente']++
      else if (d.statut === 'ACCEPTEE') ligne.Acceptées++
      else if (d.statut === 'REFUSEE') ligne.Refusées++
      const label = TYPE_LABELS[d.type] || d.type
      parType.set(label, (parType.get(label) || 0) + 1)
    }

    return {
      personnesEnConge,
      demandesParDepartement: [...parDepartement.values()],
      repartitionParType: [...parType.entries()].map(([name, value]) => ({ name, value }))
    }
  }, [demandes, annee])

  if (loading) {
    return <Loading label="Chargement du tableau de bord…" />
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />
  }

  const stats = [
    {
      label: 'Demandes en attente',
      value: etat.enAttente,
      hint: 'à traiter',
      accent: 'text-amber-600'
    },
    {
      label: 'Demandes acceptées',
      value: etat.acceptees,
      hint: 'validées',
      accent: 'text-emerald-600'
    },
    {
      label: 'Demandes refusées',
      value: etat.refusees,
      hint: 'rejetées',
      accent: 'text-red-600'
    },
    {
      label: 'Total des demandes',
      value: etat.totalDemandes,
      hint: `année ${etat.annee}`,
      accent: 'text-slate-900'
    },
    {
      label: 'Jours validés',
      value: etat.totalJoursAcceptes,
      hint: 'jours cumulés',
      accent: 'text-primary-700'
    },
    {
      label: 'Personnes en congé',
      value: personnesEnConge,
      hint: 'en ce moment',
      accent: 'text-primary-700'
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord des congés</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue d’ensemble des demandes de congé pour l’année {annee}.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{stat.label}</p>
            <p className={`mt-2 text-3xl font-bold ${stat.accent}`}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Demandes par département</h2>
          {demandesParDepartement.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              Aucune demande pour l’année {annee}.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={demandesParDepartement} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="departement" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                {Object.keys(STATUT_COULEURS).map((statut) => (
                  <Bar
                    key={statut}
                    dataKey={statut}
                    stackId="a"
                    fill={STATUT_COULEURS[statut]}
                    radius={statut === 'Refusées' ? [0, 0, 4, 4] : undefined}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Répartition par type de congé</h2>
          {repartitionParType.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">
              Aucune demande pour l’année {annee}.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={repartitionParType}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={2}
                  label={(entree) => `${entree.name} (${entree.value})`}
                >
                  {repartitionParType.map((_, index) => (
                    <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>
    </div>
  )
}
