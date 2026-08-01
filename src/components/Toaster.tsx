import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useToastStore, type ToastTone } from '@/store/useToastStore'

const toneMap: Record<ToastTone, { icon: typeof Info; accent: string }> = {
  default: { icon: Info, accent: 'text-primary' },
  success: { icon: CheckCircle2, accent: 'text-success' },
  warning: { icon: TriangleAlert, accent: 'text-warning' },
  family: { icon: Bell, accent: 'text-accent' },
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto flex max-w-[430px] flex-col gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => {
          const { icon: Icon, accent } = toneMap[t.tone]
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-slate-100 bg-white/95 p-3.5 shadow-lift backdrop-blur"
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${accent}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs leading-snug text-ink-soft">{t.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="rounded-lg p-1 text-muted hover:bg-slate-100"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
