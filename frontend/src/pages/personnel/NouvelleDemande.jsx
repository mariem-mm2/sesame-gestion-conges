import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { createDemande } from '../../api/demandes'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/Button'
import { TYPE_LABELS } from '../../lib/labels'
import { formatDate } from '../../lib/format'

const INITIAL_FORM = {
  type: 'CONGE_ANNUEL',
  dateDebut: '',
  dateFin: '',
  motif: ''
}

function calculerJours(debut, fin) {
  if (!debut || !fin) return null
  const start = new Date(`${debut}T00:00:00`)
  const end = new Date(`${fin}T00:00:00`)
  if (end < start) return -1
  return Math.round((end - start) / 86_400_000) + 1
}

function aujourdhui() {
  return new Date().toISOString().split('T')[0]
}

export default function NouvelleDemande() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [form, setForm] = useState(INITIAL_FORM)
  const [justificatif, setJustificatif] = useState(null)
  const [step, setStep] = useState('form')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const base = user.role === 'ENSEIGNANT' ? '/enseignant' : '/personnel'
  const jours = useMemo(
    () => calculerJours(form.dateDebut, form.dateFin),
    [form.dateDebut, form.dateFin]
  )
  const datesValides = jours !== null && jours > 0
  const formulaireValide = Boolean(form.type && form.dateDebut && form.dateFin) && datesValides

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleFile = (event) => {
    const file = event.target.files?.[0]
    setJustificatif(file ? { name: file.name, size: file.size } : null)
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await createDemande({
        utilisateurId: user.id,
        type: form.type,
        dateDebut: form.dateDebut,
        dateFin: form.dateFin,
        motif: form.motif.trim() || null,
        justificatif: justificatif ? justificatif.name : null
      })
      addToast('Votre demande a bien été soumise.', 'success')
      navigate(`${base}/mes-demandes`)
    } catch (err) {
      setError(err.message || 'Impossible d’envoyer la demande.')
      setStep('form')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClasses =
    'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Nouvelle demande de congé</h1>
        <p className="mt-1 text-sm text-slate-500">
          Renseignez les informations, vérifiez puis envoyez votre demande.
        </p>
      </div>

      <ol className="flex items-center gap-2 text-sm">
        <li className={`font-medium ${step === 'form' ? 'text-primary-700' : 'text-slate-400'}`}>
          1. Informations
        </li>
        <li className="text-slate-300">›</li>
        <li className={`font-medium ${step === 'recap' ? 'text-primary-700' : 'text-slate-400'}`}>
          2. Vérification
        </li>
      </ol>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        {step === 'form' && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setError(null)
              setStep('recap')
            }}
            className="space-y-5"
          >
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-slate-700">
                Type de congé
              </label>
              <select
                id="type"
                value={form.type}
                onChange={handleChange('type')}
                className={inputClasses}
              >
                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dateDebut" className="block text-sm font-medium text-slate-700">
                  Date de début
                </label>
                <input
                  id="dateDebut"
                  type="date"
                  min={aujourdhui()}
                  value={form.dateDebut}
                  onChange={handleChange('dateDebut')}
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="dateFin" className="block text-sm font-medium text-slate-700">
                  Date de fin
                </label>
                <input
                  id="dateFin"
                  type="date"
                  min={form.dateDebut || aujourdhui()}
                  value={form.dateFin}
                  onChange={handleChange('dateFin')}
                  className={inputClasses}
                />
              </div>
            </div>

            {jours !== null && (
              <div
                className={`rounded-md px-3 py-2 text-sm ${
                  jours === -1
                    ? 'bg-red-50 text-red-700'
                    : 'bg-primary-50 text-primary-800'
                }`}
              >
                {jours === -1
                  ? 'La date de fin doit être postérieure ou égale à la date de début.'
                  : `Durée estimée : ${jours} jour${jours > 1 ? 's' : ''}.`}
              </div>
            )}

            <div>
              <label htmlFor="motif" className="block text-sm font-medium text-slate-700">
                Motif
              </label>
              <textarea
                id="motif"
                rows="4"
                value={form.motif}
                onChange={handleChange('motif')}
                placeholder="Précisez le motif de votre demande…"
                className={inputClasses}
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">Pièce justificative</span>
              <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-600 hover:border-primary-400 hover:bg-primary-50">
                <input type="file" className="sr-only" onChange={handleFile} />
                {justificatif ? (
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-800">
                      {justificatif.name}
                    </span>
                    <span className="text-xs text-slate-400">
                      {(justificatif.size / 1024).toFixed(0)} Ko
                    </span>
                  </span>
                ) : (
                  <span>Choisir un fichier (PDF, image…)</span>
                )}
              </label>
              {justificatif && (
                <button
                  type="button"
                  onClick={() => setJustificatif(null)}
                  className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Retirer le fichier
                </button>
              )}
              <p className="mt-2 text-xs text-slate-400">
                L’upload est simulé dans ce prototype : seul le nom du fichier est transmis.
              </p>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={!formulaireValide}>
                Continuer
              </Button>
            </div>
          </form>
        )}

        {step === 'recap' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Vérification</h2>
              <p className="mt-1 text-sm text-slate-500">
                Vérifiez le récapitulatif avant d’envoyer votre demande.
              </p>
            </div>

            <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Type de congé</dt>
                <dd className="font-medium text-slate-900">{TYPE_LABELS[form.type]}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Date de début</dt>
                <dd className="font-medium text-slate-900">{formatDate(form.dateDebut)}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Date de fin</dt>
                <dd className="font-medium text-slate-900">{formatDate(form.dateFin)}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Durée</dt>
                <dd className="font-medium text-primary-700">
                  {jours} jour{jours > 1 ? 's' : ''}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Motif</dt>
                <dd className="max-w-[60%] text-right font-medium text-slate-900">
                  {form.motif.trim() || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500">Justificatif</dt>
                <dd className="font-medium text-slate-900">
                  {justificatif ? justificatif.name : 'Aucun'}
                </dd>
              </div>
            </dl>

            {error && (
              <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setStep('form')}>
                Retour
              </Button>
              <Button loading={submitting} onClick={handleSubmit}>
                Envoyer la demande
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
