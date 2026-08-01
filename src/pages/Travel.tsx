import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Package,
  Plane,
  Share2,
  TriangleAlert,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Field, Input } from '@/components/ui/Input'
import { SectionHeader } from '@/components/SectionHeader'
import { useAppStore } from '@/store/useAppStore'
import { useToastStore } from '@/store/useToastStore'
import { travelChecklist, travelRules } from '@/data/mockData'
import { cn } from '@/lib/utils'
import type { TravelRule } from '@/types'

const statusStyles: Record<TravelRule['status'], { badge: 'success' | 'warning' | 'danger'; ring: string; label: string }> = {
  ready: { badge: 'success', ring: 'border-l-success', label: 'Ready' },
  warning: { badge: 'warning', ring: 'border-l-warning', label: 'Review needed' },
  restricted: { badge: 'danger', ring: 'border-l-danger', label: 'Action required' },
}

function defaultDate(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

export function Travel() {
  const medications = useAppStore((s) => s.medications)
  const travelPlan = useAppStore((s) => s.travelPlan)
  const setTravelPlan = useAppStore((s) => s.setTravelPlan)
  const pushToast = useToastStore((s) => s.push)

  const [destination, setDestination] = useState(travelPlan?.destination ?? 'Japan')
  const [start, setStart] = useState(travelPlan?.startDate ?? defaultDate(14))
  const [end, setEnd] = useState(travelPlan?.endDate ?? defaultDate(26))
  const [generated, setGenerated] = useState(!!travelPlan)
  const [checked, setChecked] = useState<string[]>([])

  const days = useMemo(() => {
    const s = new Date(start).getTime()
    const e = new Date(end).getTime()
    const d = Math.round((e - s) / (1000 * 60 * 60 * 24))
    return Math.max(1, d || 12)
  }, [start, end])

  const rule = travelRules.find((r) => r.country === destination) ?? travelRules[0]

  const supply = useMemo(
    () =>
      medications
        .filter((m) => m.reminderEnabled)
        .map((m) => {
          const perDay = m.timesOfDay.length || 1
          const needed = perDay * days
          return { med: m, needed, sufficient: m.pillsRemaining >= needed }
        }),
    [medications, days],
  )

  const generate = () => {
    setTravelPlan({ destination, startDate: start, endDate: end, days })
    setGenerated(true)
    pushToast({ tone: 'success', title: 'Travel report ready', description: `${destination} · ${days} days` })
  }

  const share = () => {
    pushToast({ tone: 'default', title: 'Summary copied', description: 'Ready to share with your care team.' })
    const text = `CabinetMD travel plan — ${destination}, ${days} days. ${supply.length} medications packed.`
    navigator.clipboard?.writeText(text).catch(() => {})
  }

  const toggleCheck = (item: string) =>
    setChecked((c) => (c.includes(item) ? c.filter((x) => x !== item) : [...c, item]))

  return (
    <div>
      <header className="mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-hover">
          <Plane className="h-3.5 w-3.5" /> Travel Planner
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Going somewhere?</h1>
        <p className="text-sm text-ink-soft">We'll get your medications travel-ready.</p>
      </header>

      <Card className="mb-5">
        <CardContent className="space-y-4">
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-ink-soft">Destination</span>
            <div className="flex flex-wrap gap-2">
              {travelRules.map((r) => (
                <button
                  key={r.country}
                  onClick={() => setDestination(r.country)}
                  className={cn(
                    'rounded-2xl border px-3 py-2 text-sm font-semibold transition-colors',
                    destination === r.country
                      ? 'border-primary bg-primary-soft text-primary-hover'
                      : 'border-slate-200 bg-white text-ink-soft',
                  )}
                >
                  {r.flag} {r.country}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Departure">
              <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label="Return">
              <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </Field>
          </div>
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <CalendarDays className="h-4 w-4" /> {days} day trip
          </div>
          <Button className="w-full gap-2" size="lg" onClick={generate}>
            <Plane className="h-4 w-4" /> Generate Travel Report
          </Button>
        </CardContent>
      </Card>

      {generated && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          {/* Readiness */}
          <SectionHeader title="Travel Readiness Report" subtitle={`${rule.flag} ${rule.country}`} />
          <Card className={cn('mb-3 border-l-4', statusStyles[rule.status].ring)}>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-bold text-ink">{rule.country}</p>
                <Badge tone={statusStyles[rule.status].badge}>{statusStyles[rule.status].label}</Badge>
              </div>
              <p className="mt-1 text-sm text-ink-soft">{rule.summary}</p>
              <ul className="mt-3 space-y-1.5">
                {rule.notes.map((n) => (
                  <li key={n} className="flex items-start gap-2 text-sm text-ink-soft">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {n}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {rule.medNote && (
            <Card className="mb-3 border-l-4 border-l-danger">
              <CardContent>
                <div className="flex items-center gap-2">
                  <TriangleAlert className="h-5 w-5 text-danger" />
                  <p className="text-[15px] font-bold text-ink">{rule.medNote.medication}</p>
                </div>
                <Badge tone="danger" className="mt-2">{rule.medNote.status}</Badge>
                <ul className="mt-3 space-y-1.5">
                  {rule.medNote.guidance.map((g) => (
                    <li key={g} className="flex items-start gap-2 text-sm text-ink-soft">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" /> {g}
                    </li>
                  ))}
                </ul>
                <a
                  href={rule.medNote.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                >
                  View Official Guidance <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </CardContent>
            </Card>
          )}

          {/* Supply */}
          <div className="mt-6">
            <SectionHeader title="Travel Supply" subtitle={`Enough for ${days} days`} />
            <Card>
              <CardContent className="space-y-3">
                {supply.length === 0 && <p className="text-sm text-ink-soft">No scheduled medications to pack.</p>}
                {supply.map(({ med, needed, sufficient }) => (
                  <div key={med.id} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-primary">
                      <Package className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[15px] font-semibold text-ink">
                        {needed} {med.name}
                      </p>
                      <p className="text-xs text-ink-soft">{med.strength} · {med.pillsRemaining} on hand</p>
                    </div>
                    {sufficient ? (
                      <Badge tone="success"><Check className="h-3 w-3" /> Enough</Badge>
                    ) : (
                      <Badge tone="warning">Refill first</Badge>
                    )}
                  </div>
                ))}
                {supply.length > 0 && (
                  <p className="rounded-xl bg-primary-soft/50 px-3 py-2 text-xs text-primary-hover">
                    Tip: pack a 2-day buffer in case of delays.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Checklist */}
          <div className="mt-6">
            <SectionHeader title="Travel Checklist" subtitle={`${checked.length}/${travelChecklist.length} done`} />
            <Card>
              <CardContent className="space-y-1">
                {travelChecklist.map((item) => {
                  const isChecked = checked.includes(item)
                  return (
                    <button
                      key={item}
                      onClick={() => toggleCheck(item)}
                      className="flex w-full items-center gap-3 rounded-xl px-1 py-2.5 text-left"
                    >
                      <span
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors',
                          isChecked ? 'border-primary bg-primary text-white' : 'border-slate-300',
                        )}
                      >
                        {isChecked && <Check className="h-4 w-4" />}
                      </span>
                      <span className={cn('text-[15px]', isChecked ? 'text-muted line-through' : 'text-ink')}>
                        {item}
                      </span>
                    </button>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* Shareable summary */}
          <div className="mt-6">
            <Card className="bg-gradient-to-br from-primary to-teal-400 text-white">
              <CardContent>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <p className="text-lg font-bold">{rule.flag} {rule.country}</p>
                </div>
                <p className="mt-1 text-sm text-white/80">{days}-day trip · {supply.length} medications packed</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Carry-on ready</span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Labeled bottles</span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Doctor's letter</span>
                </div>
                <Button variant="secondary" className="mt-4 w-full gap-2 bg-white text-primary-hover" onClick={share}>
                  <Share2 className="h-4 w-4" /> Share summary
                </Button>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}

      {!generated && (
        <div>
          <SectionHeader title="Destination guides" subtitle="Tap a country above to plan" />
          <div className="space-y-2">
            {travelRules.map((r) => (
              <Card key={r.country} className={cn('border-l-4', statusStyles[r.status].ring)}>
                <CardContent className="flex items-center gap-3 py-3">
                  <span className="text-xl">{r.flag}</span>
                  <div className="flex-1">
                    <p className="text-[15px] font-bold text-ink">{r.country}</p>
                    <p className="text-xs text-ink-soft">{r.summary}</p>
                  </div>
                  <Badge tone={statusStyles[r.status].badge}>{statusStyles[r.status].label}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
