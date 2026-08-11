import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur } from '../../api/demandes'
import DemandesTable from '../../components/DemandesTable'
import ErrorState from '../../components/ErrorState'

export default function Historique() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDemandesUtilisateur(user.id)
      const triees = [...data].sort(
        (a, b) => new Date(b.dateDebut) - new Date(a.dateDebut)
      )
      setDemandes(triees)
    } catch (err) {
      setError(err.message || 'Impossible de charger l’historique.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [user.id])

  if (error) {
    return <ErrorState message={error} onRetry={load} />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Historique des congés</h1>
        <p className="mt-1 text-sm text-slate-500">
          Toutes vos demandes, passées et à venir, triées par date de début.
        </p>
      </div>

      <DemandesTable
        demandes={demandes}
        loading={loading}
        emptyMessage="Aucun congé dans votre historique."
      />
    </div>
  )
}
