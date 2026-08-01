import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Bell, Check, Clock, SkipForward, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { SectionHeader } from '@/components/SectionHeader'
import { PillIcon } from '@/components/PillIcon'
import { useAppStore, todayKey } from '@/store/useAppStore'
import { useToastStore } from '@/store/useToastStore'
import { cn } from '@/lib/utils'
import type { DoseStatus, Medication } from '@/types'

interface Entry {
  med: Medication
  time: string
  minutes: number
}

function toMinutes(t: string): number {
  const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!m) return 0
  let h = Number(m[1]) % 12
  if (/pm/i.test(m[3])) h += 12
  return h * 60 + Number(m[2])
}

export function Reminders() {
  const medications = useAppStore((s) => s.medications)
  const doseLog = useAppStore((s) => s.doseLog)
  const setDoseStatus = useAppStore((s) => s.setDoseStatus)
  const addNotification = useAppStore((s) => s.addNotification)
  const notifications = useAppStore((s) => s.notifications)
  const patient = useAppStore((s) => s.patient)
  const pushToast = useToastStore((s) => s.push)

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = []
    for (const med of medications) {
      if (!med.reminderEnabled) continue
      const times = med.timesOfDay.length ? med.timesOfDay : ['8:00 AM']
      for (const time of times) list.push({ med, time, minutes: toMinutes(time) })
    }
    return list.sort((a, b) => a.minutes - b.minutes)
  }, [medications])

  const done = entries.filter((e) => doseLog[todayKey(e.med.id, e.time)] === 'taken').length
  const allDone = entries.length > 0 && done === entries.length

  const handle = (entry: Entry, status: DoseStatus) => {
    setDoseStatus(entry.med.id, entry.time, status)
    const label = `${entry.med.name} ${entry.med.strength}`

    if (status === 'taken') {
      pushToast({ tone: 'success', title: 'Nice work!', description: `${label} marked taken.` })
    } else if (status === 'snoozed') {
      pushToast({ tone: 'warning', title: 'Snoozed 15 minutes', description: `We'll remind you again.` })
    } else if (status === 'skipped') {
      const ts = new Date().toISOString().slice(0, 10) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      addNotification({
        id: Math.random().toString(36).slice(2),
        recipient: patient.caregiver.name.split(' ')[0],
        relation: patient.caregiver.relation,
        timestamp: ts,
        message: 'Skipped a dose',
        medication: label,
      })
      pushToast({
        tone: 'family',
        title: `Alert sent to ${patient.caregiver.name.split(' ')[0]} (${patient.caregiver.relation})`,
        description: `Skipped: ${label}`,
      })
    }
  }

  if (entries.length === 0) {
    return (
      <div className="py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-soft text-primary-hover">
          <Bell className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold text-ink">No reminders yet</h1>
        <p className="mt-2 text-sm text-ink-soft">Turn on reminders for a medication to see it here.</p>
      </div>
    )
  }

  return (
    <div>
      <SectionHeader title="Today's schedule" subtitle={`${done} of ${entries.length} doses taken`} />

      {allDone && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="mb-4 bg-success-soft">
            <CardContent className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-success text-white">
                <Check className="h-5 w-5" />
              </div>
              <p className="text-[15px] font-bold text-success">
                Nice work, {patient.firstName} — all caught up for today!
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="relative pl-6">
        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200" />
        <div className="space-y-3">
          {entries.map((entry) => {
            const status = (doseLog[todayKey(entry.med.id, entry.time)] ?? 'pending') as DoseStatus
            return (
              <TimelineItem key={`${entry.med.id}-${entry.time}`} entry={entry} status={status} onAction={handle} />
            )
          })}
        </div>
      </div>

      <div className="mt-8">
        <SectionHeader
          title="Family alerts"
          subtitle={`Keeping ${patient.caregiver.name.split(' ')[0]} in the loop`}
        />
        <Card className="mb-3">
          <CardContent className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-ink">{patient.caregiver.name}</p>
              <p className="text-xs text-ink-soft">{patient.caregiver.relation} · {patient.caregiver.phone}</p>
            </div>
            <Badge tone="success" className="ml-auto">Active</Badge>
          </CardContent>
        </Card>

        <div className="space-y-2">
          {notifications.slice(0, 8).map((n) => (
            <div key={n.id} className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3 shadow-soft">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">
                  Sent to {n.recipient} ({n.relation})
                </p>
                <p className="text-xs text-ink-soft">
                  {n.message} · {n.medication}
                </p>
              </div>
              <span className="whitespace-nowrap text-[11px] text-muted">{n.timestamp.split(' ')[1] ?? ''}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function TimelineItem({
  entry,
  status,
  onAction,
}: {
  entry: Entry
  status: DoseStatus
  onAction: (entry: Entry, status: DoseStatus) => void
}) {
  const dotColor =
    status === 'taken' ? 'bg-success' : status === 'skipped' ? 'bg-danger' : status === 'snoozed' ? 'bg-warning' : 'bg-primary'

  return (
    <div className="relative">
      <span className={cn('absolute -left-[22px] top-5 h-3.5 w-3.5 rounded-full ring-4 ring-bg', dotColor)} />
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50">
              <PillIcon pill={entry.med.pillColorShape} size={36} />
            </div>
            <div className="flex-1">
              <p className="text-[15px] font-bold text-ink">{entry.med.name} {entry.med.strength}</p>
              <p className="flex items-center gap-1 text-xs text-ink-soft">
                <Clock className="h-3 w-3" /> {entry.time}
              </p>
            </div>
            <StatusBadge status={status} />
          </div>

          {status === 'pending' || status === 'snoozed' ? (
            <div className="mt-3 grid grid-cols-3 gap-2">
              <ActionBtn tone="taken" icon={Check} label="Taken" onClick={() => onAction(entry, 'taken')} />
              <ActionBtn tone="snooze" icon={Clock} label="Snooze" onClick={() => onAction(entry, 'snoozed')} />
              <ActionBtn tone="skip" icon={SkipForward} label="Skip" onClick={() => onAction(entry, 'skipped')} />
            </div>
          ) : (
            <button
              onClick={() => onAction(entry, 'pending')}
              className="mt-3 w-full rounded-xl bg-slate-50 py-2 text-xs font-semibold text-ink-soft"
            >
              Undo
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: DoseStatus }) {
  if (status === 'taken') return <Badge tone="success"><Check className="h-3 w-3" /> Taken</Badge>
  if (status === 'skipped') return <Badge tone="danger">Skipped</Badge>
  if (status === 'snoozed') return <Badge tone="warning">Snoozed</Badge>
  return <Badge tone="primary">Due</Badge>
}

function ActionBtn({
  tone,
  icon: Icon,
  label,
  onClick,
}: {
  tone: 'taken' | 'snooze' | 'skip'
  icon: typeof Check
  label: string
  onClick: () => void
}) {
  const tones = {
    taken: 'bg-success-soft text-success hover:bg-success/15',
    snooze: 'bg-warning-soft text-warning hover:bg-warning/15',
    skip: 'bg-slate-100 text-ink-soft hover:bg-slate-200',
  }
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn('flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors', tones[tone])}
    >
      <Icon className="h-4 w-4" /> {label}
    </motion.button>
  )
}
