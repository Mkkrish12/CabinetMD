import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ArrowLeft, Ban, CalendarClock, Info, Package, Pencil } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PillIcon } from '@/components/PillIcon'
import { MedForm } from '@/components/MedForm'
import { useAppStore } from '@/store/useAppStore'
import { useToastStore } from '@/store/useToastStore'
import {
  generateAdherenceHistory,
  monthlyAdherence,
  overallAdherenceRate,
} from '@/data/mockData'
import { daysUntil, formatDate, isExpired } from '@/lib/utils'

export function MedicationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const medications = useAppStore((s) => s.medications)
  const updateMedication = useAppStore((s) => s.updateMedication)
  const deleteMedication = useAppStore((s) => s.deleteMedication)
  const pushToast = useToastStore((s) => s.push)
  const [editing, setEditing] = useState(false)

  const med = medications.find((m) => m.id === id)

  const chart = useMemo(() => {
    if (!med) return { data: [], rate: 0 }
    const history = generateAdherenceHistory(med.id, 24)
    const monthly = monthlyAdherence(history).map((m) => ({
      ...m,
      label: new Date(m.month + '-01').toLocaleDateString(undefined, { month: 'short' }),
    }))
    return { data: monthly, rate: overallAdherenceRate(history) }
  }, [med])

  if (!med) {
    return (
      <div className="py-20 text-center">
        <p className="text-ink-soft">Medication not found.</p>
        <Button className="mt-4" onClick={() => navigate('/cabinet')}>
          Back to cabinet
        </Button>
      </div>
    )
  }

  const expired = isExpired(med.expiration)
  const dosesPerDay = med.timesOfDay.length || 1
  const daysRemaining = Math.floor(med.pillsRemaining / dosesPerDay)
  const supplyPct = Math.min(100, Math.round((med.pillsRemaining / (med.quantity || 1)) * 100))

  if (editing) {
    return (
      <div>
        <BackBar onBack={() => setEditing(false)} title={`Edit ${med.name}`} />
        <MedForm
          initial={med}
          submitLabel="Save changes"
          onSubmit={(updated) => {
            updateMedication(med.id, updated)
            setEditing(false)
            pushToast({ tone: 'success', title: 'Changes saved', description: `${updated.name} updated.` })
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    )
  }

  return (
    <div>
      <BackBar onBack={() => navigate('/cabinet')} title="Medication" />

      <Card className={expired ? 'border-danger/30' : ''}>
        <CardContent className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-slate-50">
            <PillIcon pill={med.pillColorShape} size={52} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-ink">{med.name}</h1>
            <p className="text-sm text-ink-soft">
              {med.strength} · {med.conditionTreated}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone={med.type === 'Rx' ? 'rx' : 'otc'}>{med.type}</Badge>
              {expired && <Badge tone="danger">Expired</Badge>}
            </div>
          </div>
        </CardContent>
      </Card>

      <InfoNote />

      <Section title="What it's for">
        <p className="text-[15px] leading-relaxed text-ink-soft">{med.plainLanguageSummary}</p>
      </Section>

      <Section title="How to take it">
        <ul className="space-y-2 text-[15px] text-ink-soft">
          <li><span className="font-semibold text-ink">Schedule:</span> {med.frequency}</li>
          <li><span className="font-semibold text-ink">Instructions:</span> {med.instructions || '—'}</li>
          {med.timesOfDay.length > 0 && (
            <li><span className="font-semibold text-ink">Times:</span> {med.timesOfDay.join(', ')}</li>
          )}
          {med.notes && <li><span className="font-semibold text-ink">Note:</span> {med.notes}</li>}
        </ul>
      </Section>

      {med.commonSideEffects.length > 0 && (
        <Section title="Common side effects">
          <div className="flex flex-wrap gap-2">
            {med.commonSideEffects.map((s) => (
              <Badge key={s} tone="neutral">{s}</Badge>
            ))}
          </div>
        </Section>
      )}

      <Section title="Supply & refills">
        <div className="grid grid-cols-2 gap-3">
          <MiniStat icon={Package} label="Pills left" value={`${med.pillsRemaining}`} sub={`~${daysRemaining} days`} />
          <MiniStat
            icon={CalendarClock}
            label="Expires"
            value={formatDate(med.expiration)}
            sub={expired ? 'Expired' : `${daysUntil(med.expiration)} days`}
            tone={expired ? 'danger' : 'default'}
          />
        </div>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs font-medium text-ink-soft">
            <span>Supply</span>
            <span>{med.refills} refills left</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${supplyPct < 30 ? 'bg-warning' : 'bg-primary'}`}
              style={{ width: `${supplyPct}%` }}
            />
          </div>
        </div>
      </Section>

      <Section title="Adherence — last 24 months" subtitle={`${chart.rate}% overall`}>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chart.data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f6" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} interval={2} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Bar dataKey="taken" stackId="a" fill="#4ECDC4" radius={[3, 3, 0, 0]} />
              <Bar dataKey="skipped" stackId="a" fill="#f59e0b" />
              <Bar dataKey="missed" stackId="a" fill="#ef4444" />
              <Line type="monotone" dataKey="rate" stroke="#0f172a" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-ink-soft">
          <Legend color="#4ECDC4" label="Taken" />
          <Legend color="#f59e0b" label="Skipped" />
          <Legend color="#ef4444" label="Missed" />
          <Legend color="#0f172a" label="Rate %" />
        </div>
      </Section>

      <div className="mt-6 flex gap-3">
        <Button variant="outline" className="flex-1 gap-2" onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" /> Edit
        </Button>
        <Button
          variant="danger"
          className="flex-1 gap-2"
          onClick={() => {
            deleteMedication(med.id)
            pushToast({ tone: 'default', title: `${med.name} discontinued`, description: 'Removed from your cabinet.' })
            navigate('/cabinet')
          }}
        >
          <Ban className="h-4 w-4" /> Discontinue
        </Button>
      </div>
    </div>
  )
}

function BackBar({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <button
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-soft"
        aria-label="Back"
      >
        <ArrowLeft className="h-5 w-5 text-ink" />
      </button>
      <h2 className="text-lg font-bold text-ink">{title}</h2>
    </div>
  )
}

function InfoNote() {
  return (
    <div className="mt-4 flex items-start gap-2 rounded-2xl bg-primary-soft/60 px-4 py-3 text-xs leading-relaxed text-primary-hover">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <span>For informational purposes only — not medical advice. Always follow your care team.</span>
    </div>
  )
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-6">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-base font-bold text-ink">{title}</h3>
        {subtitle && <span className="text-sm font-semibold text-primary">{subtitle}</span>}
      </div>
      <Card>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  )
}

function MiniStat({
  icon: Icon,
  label,
  value,
  sub,
  tone = 'default',
}: {
  icon: typeof Package
  label: string
  value: string
  sub: string
  tone?: 'default' | 'danger'
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <Icon className={`h-4 w-4 ${tone === 'danger' ? 'text-danger' : 'text-primary'}`} />
      <p className="mt-2 text-xs font-medium text-ink-soft">{label}</p>
      <p className="text-[15px] font-bold text-ink">{value}</p>
      <p className={`text-xs ${tone === 'danger' ? 'text-danger' : 'text-ink-soft'}`}>{sub}</p>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}
