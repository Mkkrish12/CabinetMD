import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, ChevronRight, Package, Pill, ShieldAlert, Sparkles, TriangleAlert } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SectionHeader } from '@/components/SectionHeader'
import { GemmaBadge } from '@/components/GemmaBadge'
import { useAppStore } from '@/store/useAppStore'
import { safetyBriefItems } from '@/data/mockData'
import { greeting, isExpired } from '@/lib/utils'

const toneAccent: Record<string, string> = {
  primary: 'border-l-primary bg-primary-soft/40',
  success: 'border-l-success bg-success-soft/50',
  warning: 'border-l-warning bg-warning-soft/60',
  danger: 'border-l-danger bg-danger-soft/60',
}

export function Home() {
  const navigate = useNavigate()
  const patient = useAppStore((s) => s.patient)
  const medications = useAppStore((s) => s.medications)
  const loadDemoCabinet = useAppStore((s) => s.loadDemoCabinet)

  const stats = useMemo(() => {
    const reminders = medications.filter((m) => m.reminderEnabled).length
    const expired = medications.filter((m) => isExpired(m.expiration)).length
    const safetyAlerts = safetyBriefItems.filter((s) => s.tone !== 'green').length
    return { count: medications.length, reminders, expired, safetyAlerts }
  }, [medications])

  const brief = useMemo(
    () => [
      { icon: '💊', text: 'Take Lisinopril at 8:00 AM', tone: 'primary' },
      { icon: '🍽️', text: 'Take Metformin with breakfast', tone: 'success' },
      { icon: '🍊', text: 'Avoid grapefruit today', tone: 'warning' },
      { icon: '💊', text: 'Check before taking additional acetaminophen', tone: 'danger' },
      { icon: '⚠️', text: 'One medication has expired', tone: 'danger' },
    ],
    [],
  )

  if (medications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-soft text-primary-hover">
          <Pill className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold text-ink">Your cabinet is empty</h1>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">
          Load a starter cabinet to see CabinetMD in action.
        </p>
        <Button className="mt-6" onClick={loadDemoCabinet}>
          Load Sample Cabinet
        </Button>
      </div>
    )
  }

  return (
    <div>
      <header className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-ink-soft">{greeting()},</p>
            <h1 className="text-3xl font-bold tracking-tight text-ink">{patient.firstName}!</h1>
          </div>
          <GemmaBadge />
        </div>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
          <Sparkles className="h-3.5 w-3.5" /> You're on track this week
        </span>
      </header>

      <SectionHeader title="Today's Medication Brief" subtitle="What matters right now" />
      <div className="space-y-2.5">
        {brief.map((item, i) => (
          <motion.div
            key={item.text}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.3 }}
          >
            <Card
              className={`flex items-center gap-3 border-l-4 p-4 ${toneAccent[item.tone]}`}
            >
              <span className="text-2xl">{item.icon}</span>
              <p className="flex-1 text-[15px] font-semibold text-ink">{item.text}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-7">
        <SectionHeader title="Medication Cabinet Summary" />
        <div className="grid grid-cols-2 gap-3">
          <StatTile icon={Pill} label="Medications" value={stats.count} tone="primary" onClick={() => navigate('/cabinet')} />
          <StatTile icon={Bell} label="Reminders" value={stats.reminders} tone="accent" onClick={() => navigate('/reminders')} />
          <StatTile icon={ShieldAlert} label="Safety alerts" value={stats.safetyAlerts} tone="warning" onClick={() => navigate('/safety')} />
          <StatTile icon={TriangleAlert} label="Expired" value={stats.expired} tone="danger" onClick={() => navigate('/cabinet')} />
        </div>
      </div>

      <button
        onClick={() => navigate('/safety')}
        className="mt-4 flex w-full items-center gap-3 rounded-3xl bg-ink p-4 text-left text-white shadow-card"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
          <Package className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-[15px] font-bold">Run a Safety Audit</p>
          <p className="text-xs text-white/70">Review 8 meds & 28 interactions</p>
        </div>
        <ChevronRight className="h-5 w-5 text-white/70" />
      </button>
    </div>
  )
}

function StatTile({
  icon: Icon,
  label,
  value,
  tone,
  onClick,
}: {
  icon: typeof Pill
  label: string
  value: number
  tone: 'primary' | 'accent' | 'warning' | 'danger'
  onClick: () => void
}) {
  const tones: Record<string, string> = {
    primary: 'text-primary bg-primary-soft',
    accent: 'text-accent bg-accent-soft',
    warning: 'text-warning bg-warning-soft',
    danger: 'text-danger bg-danger-soft',
  }
  return (
    <motion.button whileTap={{ scale: 0.97 }} onClick={onClick} className="text-left">
      <Card className="p-4">
        <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-2xl font-bold text-ink">{value}</p>
        <p className="text-xs font-medium text-ink-soft">{label}</p>
      </Card>
    </motion.button>
  )
}
