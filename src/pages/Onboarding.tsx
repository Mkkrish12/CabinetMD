import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HeartPulse, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/store/useAppStore'
import { celebrate } from '@/lib/confetti'

const slides = [
  {
    icon: HeartPulse,
    title: 'Welcome to CabinetMD',
    subtitle: 'Your AI Medication Safety Copilot',
    body: 'One calm home for every medication in the house — understand what you take, stay on schedule, and travel with confidence.',
  },
  {
    icon: ShieldCheck,
    title: 'Safety, built in',
    subtitle: 'Powered by on-device Gemma AI',
    body: 'CabinetMD checks for interactions, duplicate ingredients, and daily do’s and don’ts — so you always know what’s safe.',
  },
]

export function Onboarding() {
  const [index, setIndex] = useState(0)
  const completeOnboarding = useAppStore((s) => s.completeOnboarding)
  const loadDemoCabinet = useAppStore((s) => s.loadDemoCabinet)
  const hasLoadedDemo = useAppStore((s) => s.hasLoadedDemo)

  const finish = () => {
    if (!hasLoadedDemo) loadDemoCabinet()
    completeOnboarding()
    setTimeout(celebrate, 350)
  }

  const slide = slides[index]
  const Icon = slide.icon
  const isLast = index === slides.length - 1

  return (
    <div className="flex min-h-screen w-full justify-center bg-gradient-to-b from-primary-soft via-bg to-bg">
      <div className="relative flex h-screen w-full max-w-[430px] flex-col justify-between px-6 pb-10 pt-16">
        <div className="flex justify-end">
          <button onClick={finish} className="text-sm font-semibold text-ink-soft">
            Skip
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-1 flex-col items-center justify-center text-center"
          >
            <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-primary text-white shadow-lift">
              <Icon className="h-12 w-12" strokeWidth={1.8} />
            </div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary-hover shadow-soft">
              <Sparkles className="h-3.5 w-3.5" /> {slide.subtitle}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-ink">{slide.title}</h1>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink-soft">{slide.body}</p>
          </motion.div>
        </AnimatePresence>

        <div>
          <div className="mb-6 flex justify-center gap-2">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-6 bg-primary' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>
          <Button
            size="lg"
            className="w-full"
            onClick={() => (isLast ? finish() : setIndex(index + 1))}
          >
            {isLast ? 'Get started' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  )
}
