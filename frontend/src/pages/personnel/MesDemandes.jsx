import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDemandesUtilisateur } from '../../api/demandes'
import DemandesTable from '../../components/DemandesTable'
import ErrorState from '../../components/ErrorState'
import Button from '../../components/Button'

export default function MesDemandes() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const base = user.role === 'ENSEIGNANT' ? '/enseignant' : '/personnel'

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDemandesUtilisateur(user.id)
      const triees = [...data].sort(
        (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)
      )
      setDemandes(triees)
    } catch (err) {
      setError(err.message || 'Impossible de charger vos demandes.')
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes demandes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Suivi de vos demandes de congé, de la plus récente à la plus ancienne.
          </p>
        </div>
        <Link to={`${base}/nouvelle-demande`}>
          <Button>Nouvelle demande</Button>
        </Link>
      </div>

      <DemandesTable
        demandes={demandes}
        loading={loading}
        emptyMessage="Vous n’avez pas encore de demande de congé."
      />
    </div>
  )
}
