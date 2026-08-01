import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Loader2, ScanLine } from 'lucide-react'

interface ScanLoaderProps {
  steps: string[]
  title?: string
  onComplete: () => void
  stepMs?: number
}

export function ScanLoader({ steps, title = 'Scanning…', onComplete, stepMs = 850 }: ScanLoaderProps) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (active >= steps.length) {
      const t = setTimeout(onComplete, 500)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setActive((a) => a + 1), stepMs)
    return () => clearTimeout(t)
  }, [active, steps.length, stepMs, onComplete])

  return (
    <div className="flex flex-col items-center py-6">
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ repeat: Infinity, duration: 1.6 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-primary text-white shadow-lift"
      >
        <ScanLine className="h-10 w-10" />
      </motion.div>
      <h3 className="mb-5 text-lg font-bold text-ink">{title}</h3>

      <div className="w-full space-y-2.5">
        {steps.map((step, i) => {
          const done = i < active
          const current = i === active
          return (
            <motion.div
              key={step}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: done || current ? 1 : 0.4 }}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                current ? 'border-primary/40 bg-primary-soft/50' : 'border-slate-100 bg-white'
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center">
                {done ? (
                  <Check className="h-5 w-5 text-success" />
                ) : current ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                )}
              </span>
              <span className={`text-sm font-semibold ${done || current ? 'text-ink' : 'text-muted'}`}>
                {step}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
