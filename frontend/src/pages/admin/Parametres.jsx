import { useState } from 'react'
import Button from '../../components/Button'
import { useToast } from '../../context/ToastContext'

const TYPE_CONGES_DEFAUT = [
  { key: 'CONGE_ANNUEL',       label: 'Congé annuel',       actif: true,  joursMax: 30 },
  { key: 'CONGE_MALADIE',      label: 'Congé maladie',      actif: true,  joursMax: null },
  { key: 'CONGE_MATERNITE',    label: 'Congé maternité',    actif: true,  joursMax: 98 },
  { key: 'CONGE_PATERNITE',    label: 'Congé paternité',    actif: true,  joursMax: 11 },
  { key: 'CONGE_SANS_SOLDE',   label: 'Congé sans solde',   actif: true,  joursMax: null },
  { key: 'CONGE_EXCEPTIONNEL', label: 'Congé exceptionnel', actif: true,  joursMax: 5 },
  { key: 'AUTRE',              label: 'Autre',              actif: false, joursMax: null },
]

export default function Parametres() {
  const { addToast } = useToast()
  const [droitAnnuel, setDroitAnnuel] = useState(30)
  const [reliquatMax, setReliquatMax] = useState(15)
  const [notifEmail, setNotifEmail] = useState(true)
  const [notifInApp, setNotifInApp] = useState(true)
  const [types, setTypes] = useState(TYPE_CONGES_DEFAUT)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 800))
    setSaving(false)
    addToast('Paramètres enregistrés (simulation).', 'success')
  }

  const toggleType = (key) => {
    setTypes((prev) => prev.map((t) => t.key === key ? { ...t, actif: !t.actif } : t))
  }

  const setJoursMax = (key, value) => {
    setTypes((prev) => prev.map((t) => t.key === key ? { ...t, joursMax: value ? parseInt(value) : null } : t))
  }

  const inputCls = 'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500'

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramètres de la plateforme</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configuration générale des congés et des notifications.
        </p>
      </div>

      {/* Droits généraux */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Règles de congé</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Droit annuel par défaut (jours)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={droitAnnuel}
              onChange={(e) => setDroitAnnuel(Number(e.target.value))}
              className={inputCls}
            />
            <p className="mt-1 text-xs text-slate-400">Nombre de jours accordés par an à chaque employé.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Reliquat maximum reportable (jours)
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={reliquatMax}
              onChange={(e) => setReliquatMax(Number(e.target.value))}
              className={inputCls}
            />
            <p className="mt-1 text-xs text-slate-400">Plafond de jours reportables d'une année sur l'autre.</p>
          </div>
        </div>
      </section>

      {/* Types de congés */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Types de congés</h2>
        <div className="divide-y divide-slate-100">
          {types.map((type) => (
            <div key={type.key} className="flex items-center gap-4 py-3">
              <label className="flex items-center gap-2 flex-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={type.actif}
                  onChange={() => toggleType(type.key)}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className={`text-sm font-medium ${type.actif ? 'text-slate-900' : 'text-slate-400'}`}>
                  {type.label}
                </span>
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500 whitespace-nowrap">Max (j) :</label>
                <input
                  type="number"
                  min={1}
                  placeholder="—"
                  value={type.joursMax ?? ''}
                  onChange={(e) => setJoursMax(type.key, e.target.value)}
                  disabled={!type.actif}
                  className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm disabled:bg-slate-50 disabled:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Notifications</h2>
        <div className="space-y-4">
          {[
            {
              id: 'notif-email',
              label: 'Notifications par e-mail',
              description: 'Envoyer des e-mails automatiques lors de la soumission et du traitement des demandes.',
              value: notifEmail,
              onChange: setNotifEmail,
            },
            {
              id: 'notif-inapp',
              label: 'Notifications dans l\'application',
              description: 'Afficher les notifications dans l\'interface de la plateforme.',
              value: notifInApp,
              onChange: setNotifInApp,
            },
          ].map((opt) => (
            <label key={opt.id} className="flex cursor-pointer items-start gap-4">
              <div className="relative mt-0.5">
                <input
                  type="checkbox"
                  id={opt.id}
                  checked={opt.value}
                  onChange={(e) => opt.onChange(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </div>
              <div>
                <span className="text-sm font-medium text-slate-900">{opt.label}</span>
                <p className="mt-0.5 text-xs text-slate-500">{opt.description}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Info banner */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <strong>Note :</strong> Dans ce prototype, les paramètres sont simulés côté frontend.
        La persistance complète sera implémentée lors de la mise en production.
      </div>

      <div className="flex justify-end">
        <Button loading={saving} onClick={handleSave} size="lg">
          Enregistrer les paramètres
        </Button>
      </div>
    </div>
  )
}
