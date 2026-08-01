import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, House, Pill, Plane, Plus, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', label: 'Home', icon: House },
  { to: '/cabinet', label: 'Cabinet', icon: Pill },
  { to: '/safety', label: 'Safety', icon: ShieldCheck },
  { to: '/reminders', label: 'Reminders', icon: Bell },
  { to: '/travel', label: 'Travel', icon: Plane },
]

export function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const addActive = location.pathname.startsWith('/add')

  return (
    <nav className="pointer-events-auto absolute inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/90 backdrop-blur-xl">
      <div className="relative grid grid-cols-6 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {items.slice(0, 2).map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        <div className="flex items-center justify-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/add')}
            aria-label="Add medication"
            className={cn(
              '-mt-8 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lift transition-colors',
              addActive ? 'bg-primary-hover' : 'bg-primary',
            )}
          >
            <Plus className="h-7 w-7" strokeWidth={2.6} />
          </motion.button>
        </div>

        {items.slice(2).map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </div>
    </nav>
  )
}

function NavItem({ to, label, icon: Icon }: { to: string; label: string; icon: typeof House }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className="flex min-h-[44px] flex-col items-center justify-center gap-1"
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('h-6 w-6 transition-colors', isActive ? 'text-primary' : 'text-muted')}
            strokeWidth={isActive ? 2.4 : 2}
          />
          <span
            className={cn(
              'text-[10px] font-semibold whitespace-nowrap transition-colors',
              isActive ? 'text-primary' : 'text-muted',
            )}
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  )
}
