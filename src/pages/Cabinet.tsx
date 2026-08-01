import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Pill, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MedicationCard } from '@/components/MedicationCard'
import { SectionHeader } from '@/components/SectionHeader'
import { useAppStore } from '@/store/useAppStore'
import { useToastStore } from '@/store/useToastStore'
import { celebrate } from '@/lib/confetti'
import type { Medication } from '@/types'

export function Cabinet() {
  const navigate = useNavigate()
  const medications = useAppStore((s) => s.medications)
  const deleteMedication = useAppStore((s) => s.deleteMedication)
  const loadDemoCabinet = useAppStore((s) => s.loadDemoCabinet)
  const pushToast = useToastStore((s) => s.push)

  const handleDelete = (med: Medication) => {
    deleteMedication(med.id)
    pushToast({ tone: 'default', title: `${med.name} removed`, description: 'Deleted from your cabinet.' })
  }

  const handleLoadDemo = () => {
    loadDemoCabinet()
    celebrate()
    pushToast({ tone: 'success', title: 'Cabinet loaded', description: '8 medications added.' })
  }

  if (medications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-soft text-primary-hover">
          <Pill className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold text-ink">No medications yet</h1>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">
          Build your cabinet in seconds with a starter set, or add your own.
        </p>
        <Button className="mt-6 gap-2" onClick={handleLoadDemo}>
          <Sparkles className="h-4 w-4" /> Load Sample Cabinet
        </Button>
        <Button variant="ghost" className="mt-2 gap-2" onClick={() => navigate('/add')}>
          <Plus className="h-4 w-4" /> Add manually
        </Button>
      </div>
    )
  }

  return (
    <div>
      <SectionHeader
        title="My Cabinet"
        subtitle={`${medications.length} medications`}
        action={
          <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => navigate('/add')}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        }
      />

      <div className="space-y-3">
        <AnimatePresence>
          {medications.map((med) => (
            <MedicationCard key={med.id} med={med} onDelete={handleDelete} />
          ))}
        </AnimatePresence>
      </div>

      <Button variant="outline" className="mt-4 w-full gap-2" onClick={handleLoadDemo}>
        <Sparkles className="h-4 w-4" /> Reload Sample Cabinet
      </Button>
    </div>
  )
}
