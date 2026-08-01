import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BottomNav } from '@/components/BottomNav'
import { Toaster } from '@/components/Toaster'
import { useGemmaStore } from '@/store/useGemmaStore'
import { checkGemmaHealth } from '@/lib/gemma'

export function AppShell() {
  const location = useLocation()
  const gemmaEnabled = useGemmaStore((s) => s.enabled)

  useEffect(() => {
    if (gemmaEnabled) checkGemmaHealth()
  }, [gemmaEnabled])

  return (
    <div className="flex min-h-screen w-full justify-center bg-gradient-to-b from-primary-soft/60 via-bg to-bg">
      <div className="relative flex h-screen w-full max-w-[430px] flex-col overflow-hidden bg-bg shadow-lift sm:my-4 sm:h-[calc(100vh-2rem)] sm:rounded-[2.5rem] sm:border sm:border-white">
        <Toaster />

        <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="px-4 pb-28 pt-6"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

        <BottomNav />
      </div>
    </div>
  )
}
