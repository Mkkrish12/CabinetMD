import { useState } from 'react'
import { Field, Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { cn } from '@/lib/utils'
import { makeId } from '@/store/useAppStore'
import type { Medication, MedType } from '@/types'

export type MedDraft = Partial<Medication>

interface MedFormProps {
  initial?: MedDraft
  submitLabel?: string
  onSubmit: (med: Medication) => void
  onCancel?: () => void
}

function toMedication(draft: MedDraft): Medication {
  const times = draft.timesOfDay?.length
    ? draft.timesOfDay
    : draft.reminderTime
      ? [to12h(draft.reminderTime)]
      : []
  return {
    id: draft.id ?? makeId(),
    name: draft.name?.trim() || 'New medication',
    activeIngredient: draft.activeIngredient?.trim() || draft.name?.trim() || 'Unknown',
    strength: draft.strength?.trim() || '',
    dose: draft.dose?.trim() || '1 tablet',
    form: draft.form?.trim() || 'Tablet',
    type: (draft.type as MedType) || 'Rx',
    frequency: draft.frequency?.trim() || 'Once daily',
    instructions: draft.instructions?.trim() || '',
    timesOfDay: times,
    reminderTime: draft.reminderTime || '',
    reminderEnabled: draft.reminderEnabled ?? true,
    conditionTreated: draft.conditionTreated?.trim() || '',
    prescriber: draft.prescriber?.trim() || (draft.type === 'OTC' ? 'Over the counter' : ''),
    pharmacy: draft.pharmacy?.trim() || '',
    startDate: draft.startDate || new Date().toISOString().slice(0, 10),
    expiration: draft.expiration || '',
    refills: draft.refills ?? 0,
    quantity: draft.quantity ?? 30,
    pillsRemaining: draft.pillsRemaining ?? draft.quantity ?? 30,
    pillColorShape: draft.pillColorShape ?? { shape: 'round', color: '#a5b4fc' },
    plainLanguageSummary:
      draft.plainLanguageSummary || 'Added to your cabinet. Take exactly as directed on the label.',
    commonSideEffects: draft.commonSideEffects ?? [],
    notes: draft.notes?.trim() || '',
  }
}

function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  if (Number.isNaN(h)) return hhmm
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

export function MedForm({ initial, submitLabel = 'Save medication', onSubmit, onCancel }: MedFormProps) {
  const [draft, setDraft] = useState<MedDraft>({ type: 'Rx', reminderEnabled: true, ...initial })

  const set = <K extends keyof MedDraft>(key: K, value: MedDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(toMedication(draft))
      }}
    >
      <Field label="Medication name">
        <Input
          value={draft.name ?? ''}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Lisinopril"
          required
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Strength">
          <Input
            value={draft.strength ?? ''}
            onChange={(e) => set('strength', e.target.value)}
            placeholder="10 mg"
          />
        </Field>
        <Field label="Form">
          <Input
            value={draft.form ?? ''}
            onChange={(e) => set('form', e.target.value)}
            placeholder="Tablet"
          />
        </Field>
      </div>

      <Field label="Active ingredient">
        <Input
          value={draft.activeIngredient ?? ''}
          onChange={(e) => set('activeIngredient', e.target.value)}
          placeholder="Lisinopril"
        />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-ink-soft">Type</span>
        <div className="grid grid-cols-2 gap-2">
          {(['Rx', 'OTC'] as MedType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => set('type', t)}
              className={cn(
                'h-11 rounded-2xl border text-sm font-semibold transition-colors',
                draft.type === t
                  ? 'border-primary bg-primary-soft text-primary-hover'
                  : 'border-slate-200 bg-white text-ink-soft',
              )}
            >
              {t === 'Rx' ? 'Prescription' : 'Over the counter'}
            </button>
          ))}
        </div>
      </div>

      <Field label="Frequency">
        <Input
          value={draft.frequency ?? ''}
          onChange={(e) => set('frequency', e.target.value)}
          placeholder="Once daily, morning"
        />
      </Field>

      <Field label="Instructions">
        <Input
          value={draft.instructions ?? ''}
          onChange={(e) => set('instructions', e.target.value)}
          placeholder="Take 1 tablet by mouth every morning"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Reminder time">
          <Input
            type="time"
            value={draft.reminderTime ?? ''}
            onChange={(e) => set('reminderTime', e.target.value)}
          />
        </Field>
        <Field label="Expiration">
          <Input
            type="date"
            value={draft.expiration ?? ''}
            onChange={(e) => set('expiration', e.target.value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity">
          <Input
            type="number"
            value={draft.quantity ?? ''}
            onChange={(e) => set('quantity', Number(e.target.value))}
            placeholder="30"
          />
        </Field>
        <Field label="Refills">
          <Input
            type="number"
            value={draft.refills ?? ''}
            onChange={(e) => set('refills', Number(e.target.value))}
            placeholder="2"
          />
        </Field>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-ink">Daily reminder</p>
          <p className="text-xs text-ink-soft">Get a nudge at dose time</p>
        </div>
        <Switch
          checked={draft.reminderEnabled ?? true}
          onChange={(v) => set('reminderEnabled', v)}
          label="Toggle reminder"
        />
      </div>

      <Field label="Notes">
        <Textarea
          value={draft.notes ?? ''}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Anything to remember about this medication"
        />
      </Field>

      <div className="flex gap-3 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" className="flex-1">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
