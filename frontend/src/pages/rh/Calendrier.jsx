import { useEffect, useMemo, useState } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { format, getDay, parse, startOfWeek } from 'date-fns'
import { fr } from 'date-fns/locale'
import { getToutesDemandes } from '../../api/demandes'
import Loading from '../../components/Loading'
import ErrorState from '../../components/ErrorState'
import { TYPE_LABELS } from '../../lib/labels'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { fr }
})

const COULEURS_PAR_TYPE = {
  CONGE_ANNUEL: '#2563eb',
  CONGE_MALADIE: '#ef4444',
  CONGE_MATERNITE: '#d946ef',
  CONGE_PATERNITE: '#14b8a6',
  CONGE_SANS_SOLDE: '#64748b',
  CONGE_EXCEPTIONNEL: '#f59e0b',
  AUTRE: '#8b5cf6'
}

const MESSAGES = {
  allDay: 'Journée',
  previous: 'Précédent',
  next: 'Suivant',
  today: "Aujourd’hui",
  month: 'Mois',
  week: 'Semaine',
  day: 'Jour',
  agenda: 'Agenda',
  date: 'Date',
  time: 'Heure',
  event: 'Événement',
  noEventsInRange: 'Aucun congé validé sur cette période.',
  showMore: (total) => `+ ${total} autre(s)`
}

export default function Calendrier() {
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [departement, setDepartement] = useState('')
  const [type, setType] = useState('')
  const [vue, setVue] = useState('month')
  const [date, setDate] = useState(new Date())

  const charger = async () => {
    setLoading(true)
    setError(null)
    try {
      setDemandes(await getToutesDemandes())
    } catch (err) {
      setError(err.message || 'Impossible de charger le calendrier.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  const departements = useMemo(() => {
    const ensemble = new Set(demandes.map((d) => d.departement).filter(Boolean))
    return [...ensemble].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [demandes])

  const evenements = useMemo(() => {
    return demandes
      .filter((d) => d.statut === 'ACCEPTEE')
      .filter((d) => !departement || d.departement === departement)
      .filter((d) => !type || d.type === type)
      .map((d) => {
        const fin = new Date(`${d.dateFin}T00:00:00`)
        fin.setDate(fin.getDate() + 1)
        return {
          id: d.id,
          title: `${d.prenom} ${d.nom} — ${TYPE_LABELS[d.type] || d.type}`,
          start: new Date(`${d.dateDebut}T00:00:00`),
          end: fin,
          allDay: true,
          type: d.type
        }
      })
  }, [demandes, departement, type])

  const styleEvenement = (evenement) => {
    const couleur = COULEURS_PAR_TYPE[evenement.type] || '#8b5cf6'
    return {
      style: {
        backgroundColor: couleur,
        borderRadius: '4px',
        border: 'none',
        color: '#fff',
        fontSize: '12px',
        padding: '2px 6px'
      }
    }
  }

  if (loading) {
    return <Loading label="Chargement du calendrier…" />
  }

  if (error) {
    return <ErrorState message={error} onRetry={charger} />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Calendrier des absences</h1>
        <p className="mt-1 text-sm text-slate-500">Congés validés par les Ressources humaines.</p>
      </div>

      <section className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Département</span>
          <select
            value={departement}
            onChange={(e) => setDepartement(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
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
          <span className="mb-1 block text-xs font-medium text-slate-500">Type de congé</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Tous</option>
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3 pl-2">
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <span key={value} className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: COULEURS_PAR_TYPE[value] }}
              />
              {label}
            </span>
          ))}
        </div>
      </section>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <Calendar
          localizer={localizer}
          events={evenements}
          views={['month', 'week', 'day']}
          view={vue}
          onView={setVue}
          date={date}
          onNavigate={setDate}
          culture="fr"
          messages={MESSAGES}
          eventPropGetter={styleEvenement}
          defaultView="month"
          popup
          selectable={false}
        />
      </div>
    </div>
  )
}
