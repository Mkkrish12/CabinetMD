import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, BellOff, CalendarClock, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { Medication } from '@/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { PillIcon } from '@/components/PillIcon'
import { daysUntil, formatDate, isExpired } from '@/lib/utils'

interface MedicationCardProps {
  med: Medication
  onDelete: (med: Medication) => void
}

export function MedicationCard({ med, onDelete }: MedicationCardProps) {
  const navigate = useNavigate()
  const expired = isExpired(med.expiration)
  const expiringSoon = !expired && daysUntil(med.expiration) < 30

  return (
    <motion.div layout whileTap={{ scale: 0.99 }}>
      <Card
        className={`overflow-hidden ${expired ? 'border-danger/30 bg-danger-soft/30' : ''}`}
      >
        <button
          onClick={() => navigate(`/cabinet/${med.id}`)}
          className="flex w-full items-start gap-3.5 p-4 text-left"
        >
          <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-50">
            <PillIcon pill={med.pillColorShape} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[17px] font-bold text-ink">{med.name}</h3>
              <span className="text-sm font-semibold text-ink-soft">{med.strength}</span>
            </div>
            <p className="mt-0.5 truncate text-sm text-ink-soft">{med.activeIngredient}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <Badge tone={med.type === 'Rx' ? 'rx' : 'otc'}>{med.type}</Badge>
              {med.reminderEnabled ? (
                <Badge tone="primary">
                  <Bell className="h-3 w-3" /> Reminder on
                </Badge>
              ) : (
                <Badge tone="neutral">
                  <BellOff className="h-3 w-3" /> No reminder
                </Badge>
              )}
              {expired ? (
                <Badge tone="danger">
                  <TriangleAlert className="h-3 w-3" /> Expired
                </Badge>
              ) : (
                <Badge tone={expiringSoon ? 'warning' : 'neutral'}>
                  <CalendarClock className="h-3 w-3" /> Exp {formatDate(med.expiration)}
                </Badge>
              )}
            </div>
          </div>
        </button>

        <div className="flex border-t border-slate-100">
          <button
            onClick={() => navigate(`/cabinet/${med.id}`)}
            className="flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <div className="w-px bg-slate-100" />
          <button
            onClick={() => onDelete(med)}
            className="flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft/50"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </Card>
    </motion.div>
  )
}
